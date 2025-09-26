import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Calendar, Users, RotateCcw, Trash2, HelpCircle } from 'lucide-react';
import { Person, FreeTimeSlot, DateConfig, Group, DbPerson, DbTimeSlot } from '@/types';
import { groupApi, peopleApi, timeSlotsApi } from '@/db/api';
import GroupManager from '@/components/GroupManager';
import PeopleManager from '@/components/PeopleManager';
import HelpDialog from '@/components/HelpDialog';
import { toast } from 'sonner';
import { format, eachDayOfInterval, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export default function GatheringScheduler() {
  // 状态管理
  const [currentGroup, setCurrentGroup] = useState<Group | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [currentPersonId, setCurrentPersonId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 动态生成日期配置
  const dateConfigs: DateConfig[] = useMemo(() => {
    if (!currentGroup) {
      // 默认日期配置（国庆节）
      return [
        { date: '2025-10-01', display: '10月1日', dayOfWeek: '周三' },
        { date: '2025-10-02', display: '10月2日', dayOfWeek: '周四' },
        { date: '2025-10-03', display: '10月3日', dayOfWeek: '周五' },
        { date: '2025-10-04', display: '10月4日', dayOfWeek: '周六' },
        { date: '2025-10-05', display: '10月5日', dayOfWeek: '周日' },
        { date: '2025-10-06', display: '10月6日', dayOfWeek: '周一' },
        { date: '2025-10-07', display: '10月7日', dayOfWeek: '周二' },
      ];
    }

    // 根据群组的日期范围生成配置
    const startDate = parseISO(currentGroup.start_date);
    const endDate = parseISO(currentGroup.end_date);
    const dates = eachDayOfInterval({ start: startDate, end: endDate });

    return dates.map(date => ({
      date: format(date, 'yyyy-MM-dd'),
      display: format(date, 'MM月dd日', { locale: zhCN }),
      dayOfWeek: format(date, 'EEEE', { locale: zhCN })
    }));
  }, [currentGroup]);

  // 合理的聚会时间配置 (09:00-22:00)
  const hours = Array.from({ length: 14 }, (_, i) => i + 9);

  // 初始化 - 检查URL参数中的邀请码
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inviteCode = urlParams.get('invite');
    
    if (inviteCode) {
      handleJoinGroupFromUrl(inviteCode);
    }
  }, []);

  // 从URL邀请码加入群组
  const handleJoinGroupFromUrl = async (inviteCode: string) => {
    try {
      const group = await groupApi.joinGroup(inviteCode);
      if (group) {
        setCurrentGroup(group);
        toast.success('成功加入群组！');
        // 清除URL参数
        window.history.replaceState({}, '', window.location.pathname);
      } else {
        toast.error('邀请码无效');
      }
    } catch (error) {
      console.error('加入群组失败:', error);
      toast.error('加入群组失败');
    }
  };

  // 加载群组数据
  useEffect(() => {
    if (currentGroup) {
      loadGroupData();
    } else {
      setPeople([]);
      setCurrentPersonId(null);
    }
  }, [currentGroup]);

  // 加载群组的人员和时间数据
  const loadGroupData = async () => {
    if (!currentGroup) return;

    setIsLoading(true);
    try {
      const [dbPeople, dbTimeSlots] = await Promise.all([
        peopleApi.getPeople(currentGroup.id),
        timeSlotsApi.getTimeSlots(currentGroup.id)
      ]);

      // 转换数据格式
      const peopleWithSlots: Person[] = dbPeople.map((dbPerson: DbPerson) => {
        const personTimeSlots = dbTimeSlots
          .filter((slot: DbTimeSlot) => slot.person_id === dbPerson.id)
          .map(slot => ({
            date: slot.date,
            hour: slot.hour,
            isBusy: true
          }));

        return {
          id: dbPerson.id,
          name: dbPerson.name,
          busySlots: personTimeSlots
        };
      });

      setPeople(peopleWithSlots);
      
      // 如果没有选中的人员，选择第一个
      if (peopleWithSlots.length > 0 && !currentPersonId) {
        setCurrentPersonId(peopleWithSlots[0].id);
      }
    } catch (error) {
      console.error('加载群组数据失败:', error);
      toast.error('加载数据失败，请刷新页面重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 添加人员
  const handleAddPerson = async (name: string) => {
    if (!currentGroup) return;

    const dbPerson = await peopleApi.addPerson(currentGroup.id, name);
    if (dbPerson) {
      const newPerson: Person = {
        id: dbPerson.id,
        name: dbPerson.name,
        busySlots: []
      };
      setPeople(prev => [...prev, newPerson]);
      
      // 如果是第一个人员，自动选中
      if (people.length === 0) {
        setCurrentPersonId(newPerson.id);
      }
    }
  };

  // 删除人员
  const handleDeletePerson = async (personId: string) => {
    await peopleApi.deletePerson(personId);
    setPeople(prev => prev.filter(p => p.id !== personId));
    
    // 如果删除的是当前选中的人员，选择第一个剩余的人员
    if (currentPersonId === personId) {
      const remainingPeople = people.filter(p => p.id !== personId);
      setCurrentPersonId(remainingPeople.length > 0 ? remainingPeople[0].id : null);
    }
  };

  // 更新人员姓名
  const handleUpdatePersonName = async (personId: string, name: string) => {
    await peopleApi.updatePersonName(personId, name);
    setPeople(prev => prev.map(p => 
      p.id === personId ? { ...p, name } : p
    ));
  };

  // 切换时间段状态
  const toggleTimeSlot = async (date: string, hour: number) => {
    if (!currentPersonId) return;

    const currentPerson = people.find(p => p.id === currentPersonId);
    if (!currentPerson) return;

    const existingSlot = currentPerson.busySlots.find(
      slot => slot.date === date && slot.hour === hour
    );

    try {
      if (existingSlot) {
        // 删除时间段
        await timeSlotsApi.removeTimeSlot(currentPersonId, date, hour);
        setPeople(prev => prev.map(person => {
          if (person.id !== currentPersonId) return person;
          return {
            ...person,
            busySlots: person.busySlots.filter(slot => 
              !(slot.date === date && slot.hour === hour)
            )
          };
        }));
      } else {
        // 添加时间段
        await timeSlotsApi.addTimeSlot(currentPersonId, date, hour);
        setPeople(prev => prev.map(person => {
          if (person.id !== currentPersonId) return person;
          return {
            ...person,
            busySlots: [...person.busySlots, { date, hour, isBusy: true }]
          };
        }));
      }
    } catch (error) {
      console.error('更新时间段失败:', error);
      toast.error('操作失败，请重试');
    }
  };

  // 清空当前人员的时间安排
  const clearCurrentPersonSchedule = async () => {
    if (!currentPersonId) return;

    const currentPerson = people.find(p => p.id === currentPersonId);
    if (!currentPerson) return;

    if (currentPerson.busySlots.length === 0) {
      toast.info('当前人员没有时间安排需要清空');
      return;
    }

    try {
      await timeSlotsApi.clearPersonTimeSlots(currentPersonId);
      setPeople(prev => prev.map(person => 
        person.id === currentPersonId 
          ? { ...person, busySlots: [] }
          : person
      ));
      toast.success('已清空当前人员的时间安排');
    } catch (error) {
      console.error('清空时间安排失败:', error);
      toast.error('清空失败，请重试');
    }
  };

  // 重置所有人的时间安排
  const resetAllSchedules = async () => {
    if (!currentGroup) return;

    const hasAnySchedule = people.some(person => person.busySlots.length > 0);
    if (!hasAnySchedule) {
      toast.info('没有时间安排需要重置');
      return;
    }

    if (!confirm('确定要清空所有人的时间安排吗？此操作不可撤销。')) {
      return;
    }

    try {
      // 清空所有人的时间安排
      await Promise.all(
        people.map(person => timeSlotsApi.clearPersonTimeSlots(person.id))
      );
      
      setPeople(prev => prev.map(person => ({ ...person, busySlots: [] })));
      toast.success('已重置所有人的时间安排');
    } catch (error) {
      console.error('重置失败:', error);
      toast.error('重置失败，请重试');
    }
  };

  // 批量选择某天的时间段
  const toggleDaySlots = async (date: string, startHour: number, endHour: number) => {
    if (!currentPersonId) return;

    const currentPerson = people.find(p => p.id === currentPersonId);
    if (!currentPerson) return;

    // 检查这个时间段是否已经全部被标记
    const hoursInRange = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i)
      .filter(hour => hour >= 9 && hour <= 22); // 只包含合理时间范围内的小时
    const allMarked = hoursInRange.every(hour => 
      currentPerson.busySlots.some(slot => slot.date === date && slot.hour === hour)
    );

    try {
      if (allMarked) {
        // 如果全部已标记，则取消标记
        await Promise.all(
          hoursInRange.map(hour => timeSlotsApi.removeTimeSlot(currentPersonId, date, hour))
        );
        setPeople(prev => prev.map(person => {
          if (person.id !== currentPersonId) return person;
          return {
            ...person,
            busySlots: person.busySlots.filter(slot => 
              !(slot.date === date && hoursInRange.includes(slot.hour))
            )
          };
        }));
      } else {
        // 否则标记所有时间段
        const newSlots = hoursInRange
          .filter(hour => !currentPerson.busySlots.some(slot => slot.date === date && slot.hour === hour))
          .map(hour => ({ date, hour }));
        
        await timeSlotsApi.addMultipleTimeSlots(currentPersonId, newSlots);
        
        setPeople(prev => prev.map(person => {
          if (person.id !== currentPersonId) return person;
          return {
            ...person,
            busySlots: [...person.busySlots, ...newSlots.map(slot => ({ ...slot, isBusy: true }))]
          };
        }));
      }
    } catch (error) {
      console.error('批量操作失败:', error);
      toast.error('操作失败，请重试');
    }
  };

  // 计算共同空闲时间
  const calculateFreeTime = (): FreeTimeSlot[] => {
    if (people.length === 0) return [];

    const freeSlots: FreeTimeSlot[] = [];

    dateConfigs.forEach(dateConfig => {
      hours.forEach(hour => {
        // 检查是否所有人在这个时间段都空闲
        const allFree = people.every(person => 
          !person.busySlots.some(slot => 
            slot.date === dateConfig.date && slot.hour === hour
          )
        );

        if (allFree) {
          freeSlots.push({
            date: dateConfig.date,
            hour,
            dateDisplay: `${dateConfig.display} ${dateConfig.dayOfWeek}`,
            timeDisplay: `${hour.toString().padStart(2, '0')}:00-${(hour + 1).toString().padStart(2, '0')}:00`
          });
        }
      });
    });

    return freeSlots;
  };

  const freeTimeSlots = calculateFreeTime();

  // 如果没有选择群组，显示群组管理界面
  if (!currentGroup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* 标题 */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">有空么</h1>
            <p className="text-gray-600 text-sm sm:text-base">聚会活动时间登记工具，与朋友们一起登记时间安排，找到最佳聚会时间</p>
          </div>

          <GroupManager 
            currentGroup={currentGroup}
            onGroupChange={setCurrentGroup}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 标题和帮助 */}
        <div className="text-center space-y-2">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">有空么</h1>
            <HelpDialog />
          </div>
          <p className="text-gray-600 text-sm sm:text-base">
            {currentGroup ? (
              `聚会活动时间登记工具，登记${format(parseISO(currentGroup.start_date), 'yyyy年MM月dd日', { locale: zhCN })}至${format(parseISO(currentGroup.end_date), 'yyyy年MM月dd日', { locale: zhCN })}期间的忙碌时间，找到大家的共同空闲时间`
            ) : (
              '聚会活动时间登记工具，与朋友们一起登记时间安排，找到最佳聚会时间'
            )}
          </p>
        </div>

        {/* 群组信息 */}
        <GroupManager 
          currentGroup={currentGroup}
          onGroupChange={setCurrentGroup}
        />

        {/* 人员管理 */}
        <PeopleManager
          people={people}
          currentPersonId={currentPersonId}
          onPersonSelect={setCurrentPersonId}
          onAddPerson={handleAddPerson}
          onDeletePerson={handleDeletePerson}
          onUpdatePersonName={handleUpdatePersonName}
        />

        {/* 时间登记区域 */}
        {people.length > 0 && currentPersonId && (
          <Card className="bg-white/80 backdrop-blur-sm border-indigo-200">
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
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{dateConfig.display}</h3>
                        <Badge variant="outline" className="text-xs">
                          {dateConfig.dayOfWeek}
                        </Badge>
                      </div>
                      
                      {/* 快捷选择按钮 */}
                      <div className="flex gap-1 justify-center sm:justify-end">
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
                    
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2">
                      {hours.map(hour => {
                        const currentPerson = people.find(p => p.id === currentPersonId);
                        const isSelected = currentPerson?.busySlots.some(
                          slot => slot.date === dateConfig.date && slot.hour === hour
                        );
                        
                        return (
                          <button
                            key={hour}
                            onClick={() => toggleTimeSlot(dateConfig.date, hour)}
                            className={`p-2 text-xs rounded-md border-2 transition-all hover:scale-105 ${
                              isSelected
                                ? 'bg-red-500 border-red-600 text-white shadow-md'
                                : 'bg-white border-gray-300 text-gray-700 hover:border-indigo-400'
                            }`}
                          >
                            {hour.toString().padStart(2, '0')}:00
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* 操作按钮 */}
              <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t">
                <Button
                  variant="outline"
                  onClick={clearCurrentPersonSchedule}
                  disabled={isLoading}
                  className="flex items-center gap-2 justify-center"
                >
                  <Trash2 className="h-4 w-4" />
                  清空当前
                </Button>
                <Button
                  variant="outline"
                  onClick={resetAllSchedules}
                  disabled={isLoading}
                  className="flex items-center gap-2 justify-center"
                >
                  <RotateCcw className="h-4 w-4" />
                  重置全部
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 共同空闲时间显示 */}
        <Card className="bg-white/80 backdrop-blur-sm border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-green-600" />
              共同空闲时间
            </CardTitle>
          </CardHeader>
          <CardContent>
            {people.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>请先添加人员并登记时间安排</p>
              </div>
            ) : freeTimeSlots.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>暂无共同空闲时间</p>
                <p className="text-sm">请调整时间安排或减少忙碌时间段</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-green-700 font-medium">
                  找到 {freeTimeSlots.length} 个共同空闲时间段，适合安排聚会：
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {freeTimeSlots.map((slot, index) => (
                    <div
                      key={`${slot.date}-${slot.hour}`}
                      className="p-3 bg-green-50 border border-green-200 rounded-lg"
                    >
                      <div className="font-medium text-green-800">{slot.dateDisplay}</div>
                      <div className="text-sm text-green-600">{slot.timeDisplay}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}