import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { HelpCircle, Users, Clock, CheckCircle2, MousePointer, Share2 } from 'lucide-react';

const HelpDialog = () => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <HelpCircle className="h-4 w-4" />
          使用说明
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-indigo-600" />
            使用说明
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <Share2 className="h-4 w-4 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">1. 创建或加入群组</h3>
                <p className="text-sm text-gray-600 mb-2">
                  首先需要创建新群组或加入现有群组：
                </p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• <strong>创建群组</strong>：输入群组名称，系统会生成6位邀请码</li>
                  <li>• <strong>加入群组</strong>：输入朋友分享的邀请码</li>
                  <li>• <strong>分享群组</strong>：复制邀请码或分享链接给朋友</li>
                  <li>• 每个群组的数据完全独立，互不影响</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">2. 管理人员</h3>
                <p className="text-sm text-gray-600 mb-2">
                  自由添加和管理群组成员：
                </p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• 点击"添加人员"按钮添加新成员</li>
                  <li>• 点击编辑图标修改成员姓名</li>
                  <li>• 点击删除图标移除成员（至少保留1人）</li>
                  <li>• 点击人员卡片选择当前要登记时间的人</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <Clock className="h-4 w-4 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">3. 标记忙碌时间</h3>
                <p className="text-sm text-gray-600 mb-2">
                  为选中的人员标记2025年10月1日至10月7日期间的忙碌时间（09:00-22:00）：
                </p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• 点击时间格子标记为忙碌（变红色）</li>
                  <li>• 再次点击可取消标记</li>
                  <li>• 使用快捷按钮：上午(9-12)、下午(12-18)、晚上(18-22)</li>
                  <li>• 可以使用"清空当前"按钮清除当前人员的所有安排</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">4. 查看共同空闲时间</h3>
                <p className="text-sm text-gray-600 mb-2">
                  系统会自动计算所有人都空闲的时间段：
                </p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• 实时显示共同空闲时间</li>
                  <li>• 只有当群组内所有人在同一时间段都没有标记忙碌时，该时段才会显示为空闲</li>
                  <li>• 绿色卡片显示具体的日期和时间段</li>
                  <li>• 数据实时同步，所有成员都能看到最新结果</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <MousePointer className="h-4 w-4 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">5. 实用功能</h3>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• <strong>邀请朋友</strong>：复制邀请码或分享链接</li>
                  <li>• <strong>人员管理</strong>：自由添加、删除、重命名成员</li>
                  <li>• <strong>快捷选择</strong>：使用上午/下午/晚上按钮批量选择时间段</li>
                  <li>• <strong>清空当前</strong>：清除当前人员的所有时间安排</li>
                  <li>• <strong>重置全部</strong>：清除所有人员的时间安排</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">💡 使用建议</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• 建议每个人都登记完整的忙碌时间后再查看结果</li>
              <li>• 可以让每个人轮流使用这个工具登记自己的时间</li>
              <li>• 也可以分享邀请码，让朋友们在自己的设备上登记</li>
              <li>• 如果没有找到合适的共同空闲时间，可以调整个人安排</li>
              <li>• 时间范围为09:00-22:00，避开了不适合聚会的凌晨和早晨时段</li>
              <li>• 数据会自动保存，刷新页面不会丢失</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default HelpDialog;