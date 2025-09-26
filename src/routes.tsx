import GatheringScheduler from './pages/GatheringScheduler';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: '有空么 - 聚会活动时间登记',
    path: '/',
    element: <GatheringScheduler />
  }
];

export default routes;