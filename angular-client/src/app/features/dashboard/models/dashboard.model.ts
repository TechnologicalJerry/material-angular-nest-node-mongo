export interface DashboardMetric {
	label: string;
	value: number;
	trend: 'up' | 'down' | 'flat';
}

export interface DashboardSummary {
	title: string;
	metrics: DashboardMetric[];
}
