import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, Users, CheckCircle2, Edit2, Save, X } from 'lucide-react';
import HelpDialog from '@/components/HelpDialog';
import type { Person, TimeSlot, FreeTimeSlot, DateConfig } from '@/types';

const GatheringScheduler = () => {
  // 国庆7天的日期配置
  const dateConfigs: DateConfig[] = [
    { date: '2025-10-01', display: '10月1日', dayOfWeek: '周三' },
    { date: '2025-10-02', display: '10月2日', dayOfWeek: '周四' },
    { date: '2025-10-03', display: '10月3日', dayOfWeek: '周五' },
    { date: '2025-10-04', display: '10月4日', dayOfWeek: '周六' },
    { date: '2025-10-05', display: '10月5日', dayOfWeek: '周日' },
    { date: '2025-10-06', display: '10月6日', dayOfWeek: '周一' },
    { date: '2025-10-07', display: '10月7日', dayOfWeek: '周二' },
  ];

  // 合理的聚会时间配置 (09:00-22:00)
  const hours = Array.from({ length: 14 }, (_, i) => i + 9);

  // 初始化4个人的数据
  const [people, setPeople] = useState<Person[]>([
    { id: 1, name: '小明', busySlots: [] },
    { id: 2, name: '小红', busySlots: [] },
    { id: 3, name: '小李', busySlots: [] },
    { id: 4, name: '小王', busySlots: [] },
  ]);

  const [currentPersonId, setCurrentPersonId] = useState<number>(1);
  const [editingPersonId, setEditingPersonId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState<string>('');

  // 开始编辑姓名
  const startEditName = (person: Person) => {
    setEditingPersonId(person.id);
    setEditingName(person.name);
  };

  // 保存姓名
  const saveName = () => {
    if (editingName.trim()) {
      setPeople(prev => prev.map(person => 
        person.id === editingPersonId 
          ? { ...person, name: editingName.trim() }
          : person
      ));
    }
    setEditingPersonId(null);
    setEditingName('');
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditingPersonId(null);
    setEditingName('');
  };

  // 切换时间段忙碌状态
  const toggleTimeSlot = (date: string, hour: number) => {
    setPeople(prev => prev.map(person => {
      if (person.id !== currentPersonId) return person;
      
      const existingSlotIndex = person.busySlots.findIndex(
        slot => slot.date === date && slot.hour === hour
      );
      
      if (existingSlotIndex >= 0) {
        // 移除已存在的忙碌时间段
        return {
          ...person,
          busySlots: person.busySlots.filter((_, index) => index !== existingSlotIndex)
        };
      } else {
        // 添加新的忙碌时间段
        return {
          ...person,
          busySlots: [...person.busySlots, { date, hour, isBusy: true }]
        };
      }
    }));
  };

  // 检查某个时间段是否被当前人标记为忙碌
  const isSlotBusy = (date: string, hour: number): boolean => {
    const currentPerson = people.find(p => p.id === currentPersonId);
    return currentPerson?.busySlots.some(slot => 
      slot.date === date && slot.hour === hour
    ) || false;
  };

  // 计算共同空闲时间
  const freeTimeSlots = useMemo((): FreeTimeSlot[] => {
    const allFreeSlots: FreeTimeSlot[] = [];
    
    dateConfigs.forEach(dateConfig => {
      hours.forEach(hour => {
        // 检查这个时间段是否所有人都空闲
        const isAllFree = people.every(person => 
          !person.busySlots.some(slot => 
            slot.date === dateConfig.date && slot.hour === hour
          )
        );
        
        if (isAllFree) {
          allFreeSlots.push({
            date: dateConfig.date,
            hour,
            dateDisplay: `${dateConfig.display} (${dateConfig.dayOfWeek})`,
            timeDisplay: `${hour.toString().padStart(2, '0')}:00-${(hour + 1).toString().padStart(2, '0')}:00`
          });
        }
      });
    });
    
    return allFreeSlots;
  }, [people, dateConfigs, hours]);

  // 格式化时间显示
  const formatTime = (hour: number): string => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  // 清空当前人的所有安排
  const clearCurrentPersonSchedule = () => {
    setPeople(prev => prev.map(person => 
      person.id === currentPersonId 
        ? { ...person, busySlots: [] }
        : person
    ));
  };

  // 重置所有人的安排
  const resetAllSchedules = () => {
    setPeople(prev => prev.map(person => ({ ...person, busySlots: [] })));
  };

  // 批量选择某天的时间段
  const toggleDaySlots = (date: string, startHour: number, endHour: number) => {
    const currentPerson = people.find(p => p.id === currentPersonId);
    if (!currentPerson) return;

    // 检查这个时间段是否已经全部被标记
    const hoursInRange = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i)
      .filter(hour => hour >= 9 && hour <= 22); // 只包含合理时间范围内的小时
    const allMarked = hoursInRange.every(hour => 
      currentPerson.busySlots.some(slot => slot.date === date && slot.hour === hour)
    );

    setPeople(prev => prev.map(person => {
      if (person.id !== currentPersonId) return person;
      
      if (allMarked) {
        // 如果全部已标记，则取消标记
        return {
          ...person,
          busySlots: person.busySlots.filter(slot => 
            !(slot.date === date && hoursInRange.includes(slot.hour))
          )
        };
      } else {
        // 否则标记所有时间段
        const newSlots = hoursInRange
          .filter(hour => !person.busySlots.some(slot => slot.date === date && slot.hour === hour))
          .map(hour => ({ date, hour, isBusy: true }));
        
        return {
          ...person,
          busySlots: [...person.busySlots, ...newSlots]
        };
      }
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 标题区域 */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Calendar className="h-8 w-8 text-indigo-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              国庆聚会时间登记工具
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            让4位朋友分别登记2025年10月1日至10月7日期间的忙碌时间，系统将自动计算出大家的共同空闲时间段
          </p>
          <div className="flex justify-center">
            <HelpDialog />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* 左侧：人员选择和时间登记 */}
          <div className="xl:col-span-2 space-y-6">
            {/* 人员选择 */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-600" />
                  选择登记人员
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {people.map(person => (
                    <div key={person.id} className="flex items-center gap-2">
                      {editingPersonId === person.id ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="w-20 h-8 text-sm"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveName();
                              if (e.key === 'Escape') cancelEdit();
                            }}
                            autoFocus
                          />
                          <Button size="sm" variant="ghost" onClick={saveName}>
                            <Save className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={cancelEdit}>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant={currentPersonId === person.id ? "default" : "outline"}
                          onClick={() => setCurrentPersonId(person.id)}
                          className={`relative group ${
                            currentPersonId === person.id 
                              ? "bg-indigo-600 hover:bg-indigo-700" 
                              : "hover:bg-indigo-50 hover:border-indigo-300"
                          }`}
                        >
                          {person.name}
                          {person.busySlots.length > 0 && (
                            <Badge 
                              variant="secondary" 
                              className="ml-2 bg-orange-100 text-orange-700 text-xs"
                            >
                              {person.busySlots.length}
                            </Badge>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditName(person);
                            }}
                            className="ml-2 h-4 w-4 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    当前为 <span className="font-semibold text-indigo-600">
                      {people.find(p => p.id === currentPersonId)?.name}
                    </span> 登记忙碌时间
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={clearCurrentPersonSchedule}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      清空当前
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={resetAllSchedules}
                      className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                    >
                      重置全部
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 时间选择网格 */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-indigo-600" />
                  选择忙碌时间段
                </CardTitle>
                <p className="text-sm text-gray-600">
                  点击时间格子标记为忙碌（红色），再次点击取消标记。快捷操作：
                  <span className="ml-2 text-indigo-600 font-medium">上午(9-12)</span>、
                  <span className="text-indigo-600 font-medium">下午(12-18)</span>、
                  <span className="text-indigo-600 font-medium">晚上(18-22)</span>
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {dateConfigs.map(dateConfig => (
                    <div key={dateConfig.date} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg text-gray-800">
                            {dateConfig.display}
                          </h3>
                          <Badge variant="outline" className="text-xs">
                            {dateConfig.dayOfWeek}
                          </Badge>
                        </div>
                        
                        {/* 快捷选择按钮 */}
                        <div className="flex gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleDaySlots(dateConfig.date, 9, 12)}
                            className="text-xs px-2 py-1 h-6"
                          >
                            上午
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleDaySlots(dateConfig.date, 12, 17)}
                            className="text-xs px-2 py-1 h-6"
                          >
                            下午
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleDaySlots(dateConfig.date, 18, 22)}
                            className="text-xs px-2 py-1 h-6"
                          >
                            晚上
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-12 gap-2">
                        {hours.map(hour => (
                          <Button
                            key={`${dateConfig.date}-${hour}`}
                            variant="outline"
                            size="sm"
                            onClick={() => toggleTimeSlot(dateConfig.date, hour)}
                            className={`h-12 text-xs transition-all duration-200 ${
                              isSlotBusy(dateConfig.date, hour)
                                ? "bg-red-500 hover:bg-red-600 text-white border-red-500"
                                : "hover:bg-indigo-50 hover:border-indigo-300"
                            }`}
                          >
                            {formatTime(hour)}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 右侧：共同空闲时间显示 */}
          <div className="space-y-6">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  共同空闲时间
                </CardTitle>
                <p className="text-sm text-gray-600">
                  所有人都空闲的时间段
                </p>
              </CardHeader>
              <CardContent>
                {freeTimeSlots.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-gray-400 mb-2">
                      <Clock className="h-12 w-12 mx-auto" />
                    </div>
                    <p className="text-gray-500">
                      暂无共同空闲时间
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      请继续登记大家的忙碌时间
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-green-700">
                        找到 {freeTimeSlots.length} 个空闲时间段
                      </span>
                    </div>
                    
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {freeTimeSlots.map((slot, index) => (
                        <div
                          key={`${slot.date}-${slot.hour}`}
                          className="p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                        >
                          <div className="font-medium text-green-800">
                            {slot.dateDisplay}
                          </div>
                          <div className="text-sm text-green-600">
                            {slot.timeDisplay}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 登记进度 */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">登记进度</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {people.map(person => (
                    <div key={person.id} className="flex items-center justify-between">
                      <span className="font-medium">{person.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={person.busySlots.length > 0 ? "default" : "secondary"}
                          className={person.busySlots.length > 0 ? "bg-indigo-600" : ""}
                        >
                          {person.busySlots.length > 0 ? "已登记" : "未登记"}
                        </Badge>
                        {person.busySlots.length > 0 && (
                          <span className="text-xs text-gray-500">
                            {person.busySlots.length} 个时段
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GatheringScheduler;