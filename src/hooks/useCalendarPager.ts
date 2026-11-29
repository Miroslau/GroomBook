import PagerView, { PagerViewProps } from 'react-native-pager-view';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { addMonths, isSameMonth, startOfMonth } from 'date-fns';
import { CENTER_MONTH_INDEX, MONTH_OFFSETS } from '../constants/pager-constants';

type PageSelectedEvent = Parameters<NonNullable<PagerViewProps['onPageSelected']>>[0];
type PageScrollStateEvent = Parameters<NonNullable<PagerViewProps['onPageScrollStateChanged']>>[0];

export const useCalendarPager = () => {
  const pagerRef = useRef<PagerView>(null);
  const [anchorMonth, setAnchorMonth] = useState<Date>(() => startOfMonth(new Date()));

  const pagePositionRef = useRef<number>(CENTER_MONTH_INDEX);
  const needsRecenterRef = useRef<boolean>(false);
  const isRecenteringRef = useRef<boolean>(false);

  const months = useMemo<Date[]>(
    () => MONTH_OFFSETS.map((offset) => addMonths(anchorMonth, offset)),
    [anchorMonth]
  );

  const isCurrentMonth = useMemo(() => isSameMonth(anchorMonth, new Date()), [anchorMonth]);

  const handlePageSelected = useCallback((event: PageSelectedEvent) => {
    const newPage = event.nativeEvent.position;

    if (isRecenteringRef.current && newPage === CENTER_MONTH_INDEX) {
      isRecenteringRef.current = false;
      return;
    }

    isRecenteringRef.current = false;
    pagePositionRef.current = newPage;
  }, []);

  const handlePageScrollStateChanged = useCallback((event: PageScrollStateEvent) => {
    if (event.nativeEvent.pageScrollState !== 'idle') {
      return;
    }

    const deltaMonths = pagePositionRef.current - CENTER_MONTH_INDEX;
    if (deltaMonths === 0) {
      return;
    }

    needsRecenterRef.current = true;
    setAnchorMonth((prev) => addMonths(prev, deltaMonths));
  }, []);

  const goToPrevMonth = useCallback(() => {
    needsRecenterRef.current = pagePositionRef.current !== CENTER_MONTH_INDEX;
    setAnchorMonth((prev) => addMonths(prev, -1));
  }, []);

  const goToNextMonth = useCallback(() => {
    needsRecenterRef.current = pagePositionRef.current !== CENTER_MONTH_INDEX;
    setAnchorMonth((prev) => addMonths(prev, 1));
  }, []);

  const goToToday = useCallback(() => {
    needsRecenterRef.current = pagePositionRef.current !== CENTER_MONTH_INDEX;
    setAnchorMonth(startOfMonth(new Date()));
  }, []);

  useLayoutEffect(() => {
    if (!needsRecenterRef.current) {
      return;
    }

    needsRecenterRef.current = false;
    isRecenteringRef.current = true;
    pagePositionRef.current = CENTER_MONTH_INDEX;
    pagerRef.current?.setPageWithoutAnimation(CENTER_MONTH_INDEX);
  }, [anchorMonth]);

  return {
    pagerRef,
    anchorMonth,
    months,
    isCurrentMonth,
    handlePageSelected,
    handlePageScrollStateChanged,
    goToPrevMonth,
    goToNextMonth,
    goToToday,
  };
};
