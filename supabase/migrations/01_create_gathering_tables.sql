/*
# 创建聚会时间登记系统数据表

## 1. 功能概述
创建支持多群组数据隔离的聚会时间登记系统，包含群组管理、人员管理和时间安排功能。

## 2. 数据表设计

### 2.1 groups 表 - 群组信息
- `id` (uuid, 主键): 群组唯一标识
- `invite_code` (text, 唯一): 6位邀请码，用于加入群组
- `name` (text): 群组名称
- `created_at` (timestamptz): 创建时间

### 2.2 people 表 - 群组成员
- `id` (uuid, 主键): 成员唯一标识  
- `group_id` (uuid, 外键): 所属群组ID
- `name` (text): 成员姓名
- `created_at` (timestamptz): 加入时间

### 2.3 time_slots 表 - 时间安排
- `id` (uuid, 主键): 时间段唯一标识
- `person_id` (uuid, 外键): 所属成员ID
- `date` (text): 日期 (YYYY-MM-DD格式)
- `hour` (integer): 小时 (9-22)
- `created_at` (timestamptz): 创建时间

## 3. 安全策略
所有表均为公开访问，不启用RLS，支持匿名用户操作。

## 4. 索引优化
为常用查询字段创建索引以提升性能。
*/

-- 创建群组表
CREATE TABLE IF NOT EXISTS groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_code text UNIQUE NOT NULL,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 创建成员表
CREATE TABLE IF NOT EXISTS people (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES groups(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 创建时间安排表
CREATE TABLE IF NOT EXISTS time_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id uuid REFERENCES people(id) ON DELETE CASCADE,
  date text NOT NULL,
  hour integer NOT NULL CHECK (hour >= 9 AND hour <= 22),
  created_at timestamptz DEFAULT now(),
  UNIQUE(person_id, date, hour)
);

-- 创建索引优化查询性能
CREATE INDEX IF NOT EXISTS idx_groups_invite_code ON groups(invite_code);
CREATE INDEX IF NOT EXISTS idx_people_group_id ON people(group_id);
CREATE INDEX IF NOT EXISTS idx_time_slots_person_id ON time_slots(person_id);
CREATE INDEX IF NOT EXISTS idx_time_slots_date_hour ON time_slots(date, hour);

-- 生成邀请码的函数
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS text LANGUAGE plpgsql AS $$
DECLARE
  chars text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result text := '';
  i integer;
BEGIN
  FOR i IN 1..6 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$;