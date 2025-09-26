export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

// 时间段类型定义
export interface TimeSlot {
  date: string; // YYYY-MM-DD 格式
  hour: number; // 0-23
  isBusy: boolean;
}

// 人员类型定义
export interface Person {
  id: string;
  name: string;
  busySlots: TimeSlot[];
}

// 共同空闲时间段
export interface FreeTimeSlot {
  date: string;
  hour: number;
  dateDisplay: string; // 显示用的日期格式
  timeDisplay: string; // 显示用的时间格式
}

// 日期配置
export interface DateConfig {
  date: string;
  display: string;
  dayOfWeek: string;
}

// 数据库类型定义
export interface Group {
  id: string;
  invite_code: string;
  name: string;
  start_date: string; // YYYY-MM-DD 格式
  end_date: string;   // YYYY-MM-DD 格式
  created_at: string;
}

export interface DbPerson {
  id: string;
  group_id: string;
  name: string;
  created_at: string;
}

export interface DbTimeSlot {
  id: string;
  person_id: string;
  date: string;
  hour: number;
  created_at: string;
}
