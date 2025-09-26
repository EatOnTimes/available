import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { User, Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import { Person } from '@/types';
import { toast } from 'sonner';

interface PeopleManagerProps {
  people: Person[];
  currentPersonId: string | null;
  onPersonSelect: (personId: string) => void;
  onAddPerson: (name: string) => Promise<void>;
  onDeletePerson: (personId: string) => Promise<void>;
  onUpdatePersonName: (personId: string, name: string) => Promise<void>;
}

export default function PeopleManager({
  people,
  currentPersonId,
  onPersonSelect,
  onAddPerson,
  onDeletePerson,
  onUpdatePersonName
}: PeopleManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 添加新人员
  const handleAddPerson = async () => {
    if (!newPersonName.trim()) {
      toast.error('请输入姓名');
      return;
    }

    // 检查姓名是否重复
    if (people.some(p => p.name === newPersonName.trim())) {
      toast.error('姓名已存在，请使用不同的姓名');
      return;
    }

    setIsLoading(true);
    try {
      await onAddPerson(newPersonName.trim());
      setNewPersonName('');
      setIsAddDialogOpen(false);
      toast.success('人员添加成功！');
    } catch (error) {
      console.error('添加人员失败:', error);
      toast.error('添加人员失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 删除人员
  const handleDeletePerson = async (personId: string, personName: string) => {
    if (!confirm(`确定要删除 ${personName} 吗？删除后该人员的所有时间安排也会被清除。`)) {
      return;
    }

    setIsLoading(true);
    try {
      await onDeletePerson(personId);
      toast.success('人员删除成功！');
    } catch (error) {
      console.error('删除人员失败:', error);
      toast.error('删除人员失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 开始编辑姓名
  const startEditing = (personId: string, currentName: string) => {
    setEditingPersonId(personId);
    setEditingName(currentName);
  };

  // 保存编辑
  const saveEditing = async () => {
    if (!editingName.trim()) {
      toast.error('姓名不能为空');
      return;
    }

    // 检查姓名是否重复（排除当前编辑的人员）
    if (people.some(p => p.id !== editingPersonId && p.name === editingName.trim())) {
      toast.error('姓名已存在，请使用不同的姓名');
      return;
    }

    if (editingPersonId) {
      setIsLoading(true);
      try {
        await onUpdatePersonName(editingPersonId, editingName.trim());
        setEditingPersonId(null);
        setEditingName('');
        toast.success('姓名修改成功！');
      } catch (error) {
        console.error('修改姓名失败:', error);
        toast.error('修改姓名失败，请重试');
      } finally {
        setIsLoading(false);
      }
    }
  };

  // 取消编辑
  const cancelEditing = () => {
    setEditingPersonId(null);
    setEditingName('');
  };

  // 获取人员登记进度
  const getPersonProgress = (person: Person) => {
    const totalSlots = person.busySlots.length;
    if (totalSlots === 0) return '未登记';
    return `已登记 ${totalSlots} 个时间段`;
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-indigo-200">
      <CardHeader>
        <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-600" />
            人员管理
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-1" />
                添加人员
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>添加新人员</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Input
                    value={newPersonName}
                    onChange={(e) => setNewPersonName(e.target.value)}
                    placeholder="输入姓名"
                    maxLength={20}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAddPerson();
                      }
                    }}
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={handleAddPerson}
                    disabled={isLoading || !newPersonName.trim()}
                    className="flex-1"
                  >
                    {isLoading ? '添加中...' : '添加'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                    className="flex-1 sm:flex-none"
                  >
                    取消
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {people.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <User className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>还没有添加人员</p>
            <p className="text-sm">点击"添加人员"开始吧！</p>
          </div>
        ) : (
          <div className="space-y-3">
            {people.map((person) => (
              <div
                key={person.id}
                className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
                  currentPersonId === person.id
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 bg-gray-50 hover:border-indigo-300'
                }`}
                onClick={() => onPersonSelect(person.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {editingPersonId === person.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="w-32"
                          maxLength={20}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              saveEditing();
                            } else if (e.key === 'Escape') {
                              cancelEditing();
                            }
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            saveEditing();
                          }}
                          disabled={isLoading}
                        >
                          <Check className="h-4 w-4 text-green-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            cancelEditing();
                          }}
                        >
                          <X className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <h3 className="font-medium text-gray-900">{person.name}</h3>
                          <p className="text-sm text-gray-600">{getPersonProgress(person)}</p>
                        </div>
                        {currentPersonId === person.id && (
                          <Badge className="bg-indigo-600">当前选中</Badge>
                        )}
                      </>
                    )}
                  </div>
                  
                  {editingPersonId !== person.id && (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditing(person.id, person.name);
                        }}
                        disabled={isLoading}
                        className="h-8 w-8 p-0"
                      >
                        <Edit2 className="h-4 w-4 text-gray-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePerson(person.id, person.name);
                        }}
                        disabled={isLoading || people.length <= 1}
                        title={people.length <= 1 ? '至少需要保留一个人员' : '删除人员'}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {people.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>提示：</strong>点击人员卡片选择要登记时间的人员，点击编辑图标修改姓名，点击删除图标移除人员。
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}