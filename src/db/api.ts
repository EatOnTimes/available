import { supabase } from './supabase';
import { Group, DbPerson, DbTimeSlot } from '@/types';

// 群组相关API
export const groupApi = {
  // 创建新群组
  async createGroup(name: string, startDate: string, endDate: string): Promise<Group | null> {
    let inviteCode = '';
    let attempts = 0;
    const maxAttempts = 10;

    // 生成唯一邀请码
    while (attempts < maxAttempts) {
      const { data: codeData } = await supabase.rpc('generate_invite_code');
      inviteCode = codeData;

      const { data: existing } = await supabase
        .from('groups')
        .select('id')
        .eq('invite_code', inviteCode)
        .order('id', { ascending: true })
        .limit(1);

      if (!existing || existing.length === 0) {
        break;
      }
      attempts++;
    }

    if (attempts >= maxAttempts) {
      throw new Error('无法生成唯一邀请码');
    }

    const { data, error } = await supabase
      .from('groups')
      .insert({ 
        name, 
        invite_code: inviteCode,
        start_date: startDate,
        end_date: endDate
      })
      .select()
      .order('id', { ascending: true })
      .limit(1);

    if (error) throw error;
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  },

  // 通过邀请码加入群组
  async joinGroup(inviteCode: string): Promise<Group | null> {
    const { data, error } = await supabase
      .from('groups')
      .select('*')
      .eq('invite_code', inviteCode.toUpperCase())
      .order('id', { ascending: true })
      .limit(1);

    if (error) throw error;
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  },

  // 获取群组信息
  async getGroup(groupId: string): Promise<Group | null> {
    const { data, error } = await supabase
      .from('groups')
      .select('*')
      .eq('id', groupId)
      .order('id', { ascending: true })
      .limit(1);

    if (error) throw error;
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  }
};

// 人员相关API
export const peopleApi = {
  // 获取群组内所有人员
  async getPeople(groupId: string): Promise<DbPerson[]> {
    const { data, error } = await supabase
      .from('people')
      .select('*')
      .eq('group_id', groupId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // 添加人员
  async addPerson(groupId: string, name: string): Promise<DbPerson | null> {
    const { data, error } = await supabase
      .from('people')
      .insert({ group_id: groupId, name })
      .select()
      .order('id', { ascending: true })
      .limit(1);

    if (error) throw error;
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  },

  // 删除人员
  async deletePerson(personId: string): Promise<void> {
    const { error } = await supabase
      .from('people')
      .delete()
      .eq('id', personId);

    if (error) throw error;
  },

  // 更新人员姓名
  async updatePersonName(personId: string, name: string): Promise<void> {
    const { error } = await supabase
      .from('people')
      .update({ name })
      .eq('id', personId);

    if (error) throw error;
  }
};

// 时间安排相关API
export const timeSlotsApi = {
  // 获取群组内所有时间安排
  async getTimeSlots(groupId: string): Promise<DbTimeSlot[]> {
    const { data, error } = await supabase
      .from('time_slots')
      .select(`
        *,
        people!inner(group_id)
      `)
      .eq('people.group_id', groupId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // 添加忙碌时间段
  async addTimeSlot(personId: string, date: string, hour: number): Promise<void> {
    const { error } = await supabase
      .from('time_slots')
      .insert({ person_id: personId, date, hour });

    if (error && !error.message.includes('duplicate key')) {
      throw error;
    }
  },

  // 删除忙碌时间段
  async removeTimeSlot(personId: string, date: string, hour: number): Promise<void> {
    const { error } = await supabase
      .from('time_slots')
      .delete()
      .eq('person_id', personId)
      .eq('date', date)
      .eq('hour', hour);

    if (error) throw error;
  },

  // 清空某人的所有时间安排
  async clearPersonTimeSlots(personId: string): Promise<void> {
    const { error } = await supabase
      .from('time_slots')
      .delete()
      .eq('person_id', personId);

    if (error) throw error;
  },

  // 批量添加时间段
  async addMultipleTimeSlots(personId: string, slots: { date: string; hour: number }[]): Promise<void> {
    const timeSlots = slots.map(slot => ({
      person_id: personId,
      date: slot.date,
      hour: slot.hour
    }));

    const { error } = await supabase
      .from('time_slots')
      .upsert(timeSlots, { onConflict: 'person_id,date,hour' });

    if (error) throw error;
  }
};