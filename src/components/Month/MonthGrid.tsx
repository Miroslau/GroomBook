import { FC, memo, useMemo } from 'react';
import { addDays, format, isSameMonth, isToday, startOfMonth, startOfWeek } from 'date-fns';
import { View, StyleSheet } from 'react-native';
import { DARK_THEME } from '../../constants/theme';
import { MonthDayCell } from './MonthDayCell';

interface MonthGridProps {
  monthDate: Date;
  appointmentsCountMap: Record<string, number>;
  onSelectDate: (dateStr: string) => void;
}

const TOTAL_WEEKS = 6;
const DAYS_PER_WEEK = 7;

interface DayCellModel {
  day: Date;
  dateStr: string;
  isCurrentMonth: boolean;
  isTodayDay: boolean;
  isWeekend: boolean;
}

export const MonthGrid: FC<MonthGridProps> = memo(
  ({ monthDate, appointmentsCountMap, onSelectDate }) => {
    const weeks = useMemo<DayCellModel[][]>(() => {
      const firstDayOfMonth = startOfMonth(monthDate);
      const gridStart = startOfWeek(firstDayOfMonth, { weekStartsOn: 1 });

      const rows: DayCellModel[][] = [];

      for (let weekIdx = 0; weekIdx < TOTAL_WEEKS; weekIdx++) {
        const row: DayCellModel[] = [];

        for (let dayIdx = 0; dayIdx < DAYS_PER_WEEK; dayIdx++) {
          const day = addDays(gridStart, weekIdx * DAYS_PER_WEEK + dayIdx);
          const dayOfWeek = day.getDay();

          row.push({
            day,
            dateStr: format(day, 'yyyy-MM-dd'),
            isCurrentMonth: isSameMonth(day, monthDate),
            isTodayDay: isToday(day),
            isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
          });
        }

        rows.push(row);
      }

      return rows;
    }, [monthDate]);

    return (
      <View style={styles.grid}>
        {weeks.map((week, weekIndex) => (
          <View
            key={week[0].dateStr}
            style={[styles.weekRow, weekIndex < TOTAL_WEEKS - 1 && styles.weekRowBorder]}
          >
            {week.map((cell) => (
              <MonthDayCell
                key={cell.dateStr}
                day={cell.day}
                dateStr={cell.dateStr}
                isCurrentMonth={cell.isCurrentMonth}
                isTodayDay={cell.isTodayDay}
                isWeekend={cell.isWeekend}
                appointmentsCount={appointmentsCountMap[cell.dateStr] ?? 0}
                onPress={onSelectDate}
              />
            ))}
          </View>
        ))}
      </View>
    );
  }
);

MonthGrid.displayName = 'MonthGrid';

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: 10,
    paddingTop: 6,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weekRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: DARK_THEME.borderSubtle,
  },
});
