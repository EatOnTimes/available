import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Users, Plus, Share2, Copy, Check } from 'lucide-react';
import { groupApi } from '@/db/api';
import { Group } from '@/types';
import { toast } from 'sonner';

interface GroupManagerProps {
  currentGroup: Group | null;
  onGroupChange: (group: Group) => void;
}

export default function GroupManager({ currentGroup, onGroupChange }: GroupManagerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // 创建新群组
  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      toast.error('请输入群组名称');
      return;
    }

    setIsLoading(true);
    try {
      const group = await groupApi.createGroup(groupName.trim());
      if (group) {
        onGroupChange(group);
        setIsCreateDialogOpen(false);
        setGroupName('');
        toast.success('群组创建成功！');
      }
    } catch (error) {
      console.error('创建群组失败:', error);
      toast.error('创建群组失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 加入群组
  const handleJoinGroup = async () => {
    if (!inviteCode.trim()) {
      toast.error('请输入邀请码');
      return;
    }

    setIsLoading(true);
    try {
      const group = await groupApi.joinGroup(inviteCode.trim());
      if (group) {
        onGroupChange(group);
        setIsJoinDialogOpen(false);
        setInviteCode('');
        toast.success('成功加入群组！');
      } else {
        toast.error('邀请码无效，请检查后重试');
      }
    } catch (error) {
      console.error('加入群组失败:', error);
      toast.error('加入群组失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 复制邀请码
  const handleCopyInviteCode = async () => {
    if (!currentGroup) return;
    
    try {
      await navigator.clipboard.writeText(currentGroup.invite_code);
      setCopied(true);
      toast.success('邀请码已复制到剪贴板');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('复制失败，请手动复制');
    }
  };

  // 生成分享链接
  const getShareLink = () => {
    if (!currentGroup) return '';
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}?invite=${currentGroup.invite_code}`;
  };

  // 复制分享链接
  const handleCopyShareLink = async () => {
    const shareLink = getShareLink();
    try {
      await navigator.clipboard.writeText(shareLink);
      toast.success('分享链接已复制到剪贴板');
    } catch (error) {
      toast.error('复制失败，请手动复制');
    }
  };

  if (currentGroup) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-indigo-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            当前群组
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{currentGroup.name}</h3>
              <p className="text-sm text-gray-600">
                邀请码: <Badge variant="secondary" className="ml-1">{currentGroup.invite_code}</Badge>
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyInviteCode}
                className="flex items-center gap-1"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? '已复制' : '复制邀请码'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyShareLink}
                className="flex items-center gap-1"
              >
                <Share2 className="h-4 w-4" />
                分享链接
              </Button>
            </div>
          </div>
          
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>邀请朋友：</strong>分享邀请码 <code className="bg-blue-100 px-1 rounded">{currentGroup.invite_code}</code> 或分享链接给朋友，他们就可以加入这个群组一起登记时间了！
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-indigo-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-indigo-600" />
          群组管理
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-600">
          创建新群组或加入现有群组，与朋友们一起登记时间安排。
        </p>
        
        <div className="flex gap-3">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700">
                <Plus className="h-4 w-4 mr-2" />
                创建群组
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>创建新群组</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="groupName">群组名称</Label>
                  <Input
                    id="groupName"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="例如：国庆聚会安排"
                    maxLength={50}
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreateGroup}
                    disabled={isLoading || !groupName.trim()}
                    className="flex-1"
                  >
                    {isLoading ? '创建中...' : '创建群组'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    取消
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1">
                <Users className="h-4 w-4 mr-2" />
                加入群组
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>加入群组</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="inviteCode">邀请码</Label>
                  <Input
                    id="inviteCode"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    placeholder="输入6位邀请码"
                    maxLength={6}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    请输入朋友分享给你的6位邀请码
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleJoinGroup}
                    disabled={isLoading || !inviteCode.trim()}
                    className="flex-1"
                  >
                    {isLoading ? '加入中...' : '加入群组'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsJoinDialogOpen(false)}
                  >
                    取消
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
}