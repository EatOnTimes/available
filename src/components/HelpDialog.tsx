import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { HelpCircle, Users, Clock, CheckCircle2, MousePointer } from 'lucide-react';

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
                <Users className="h-4 w-4 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">1. 选择登记人员</h3>
                <p className="text-sm text-gray-600 mb-2">
                  点击人员按钮选择当前要登记时间的人。默认有4个人（小明、小红、小李、小王）。
                </p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• 可以点击人员名称旁的编辑图标修改姓名</li>
                  <li>• 已登记时间的人员会显示橙色数字标记</li>
                  <li>• 当前选中的人员会以蓝色高亮显示</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <Clock className="h-4 w-4 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">2. 标记忙碌时间</h3>
                <p className="text-sm text-gray-600 mb-2">
                  为当前选中的人员标记2025年10月1日至10月7日期间的忙碌时间（09:00-22:00）：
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
                <h3 className="font-semibold text-gray-900 mb-2">3. 查看共同空闲时间</h3>
                <p className="text-sm text-gray-600 mb-2">
                  系统会自动计算所有人都空闲的时间段：
                </p>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• 右侧面板实时显示共同空闲时间</li>
                  <li>• 只有当所有4个人在同一时间段都没有标记忙碌时，该时段才会显示为空闲</li>
                  <li>• 绿色卡片显示具体的日期和时间段</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <MousePointer className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">4. 实用功能</h3>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• <strong>编辑姓名</strong>：鼠标悬停在人员按钮上，点击编辑图标</li>
                  <li>• <strong>快捷选择</strong>：使用上午(9-12)/下午(12-18)/晚上(18-22)按钮批量选择时间段</li>
                  <li>• <strong>清空当前</strong>：清除当前人员的所有时间安排</li>
                  <li>• <strong>重置全部</strong>：清除所有人员的时间安排</li>
                  <li>• <strong>登记进度</strong>：查看每个人的登记状态</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">💡 使用建议</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• 建议每个人都登记完整的忙碌时间后再查看结果</li>
              <li>• 可以让每个人轮流使用这个工具登记自己的时间</li>
              <li>• 如果没有找到合适的共同空闲时间，可以调整个人安排</li>
              <li>• 时间范围为09:00-22:00，避开了不适合聚会的凌晨和早晨时段</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default HelpDialog;