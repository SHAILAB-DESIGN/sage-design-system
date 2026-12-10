export const categories = {
 '通用': 'Button:按钮 FloatButton:悬浮按钮 Typography:文字排版',
 '布局': 'Divider:分隔线 Flex:弹性布局 Grid:栅格 Layout:页面布局 Space:间距 Splitter:分割面板 Masonry:瀑布流',
 '导航': 'Anchor:锚点 Breadcrumb:面包屑 Dropdown:下拉菜单 Menu:导航菜单 Pagination:分页 Steps:步骤条 Tabs:标签页',
 '数据录入': 'AutoComplete:自动完成 Cascader:级联选择 Checkbox:多选框 ColorPicker:颜色选择 DatePicker:日期选择 Form:表单 Input:输入框 InputNumber:数字输入 Mentions:提及 Radio:单选框 Rate:评分 Select:选择器 Slider:滑动输入 Switch:开关 TimePicker:时间选择 Transfer:穿梭框 TreeSelect:树选择 Upload:上传',
 '数据展示': 'Avatar:头像 Badge:徽标 Calendar:日历 Card:卡片 Carousel:轮播 Collapse:折叠面板 Descriptions:描述列表 Empty:空状态 Image:图片 List:旧版列表 Listy:列表 Popover:气泡卡片 QRCode:二维码 Segmented:分段控制 Statistic:统计数值 Table:表格 Tag:标签 Timeline:时间轴 Tooltip:文字提示 Tour:漫游引导 Tree:树形控件',
 '反馈': 'Alert:警告提示 Drawer:抽屉 Message:全局消息 Modal:对话框 Notification:通知 Popconfirm:气泡确认 Progress:进度 Result:结果页 Skeleton:骨架屏 Spin:加载 Watermark:水印',
 '其他': 'BorderBeam:边框光效 Affix:固钉 App:应用上下文 ConfigProvider:全局配置',
}
export const catalog = Object.entries(categories).flatMap(([category,items])=>items.split(' ').map(pair=>{const [id,name]=pair.split(':');return {id,name,category}}))
export const officialSlug = (id:string) => id.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase()

