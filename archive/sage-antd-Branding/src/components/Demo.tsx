import { useRef, useState } from 'react'
import * as A from 'antd'
import { dropdownChevron } from '../icons/antdIcons'
const options=['生命科学','化学','物理学'].map(value=>({value,label:value}))
const tree=[{title:'研究资料',value:'root',key:'root',children:[{title:'实验记录',value:'lab',key:'lab'},{title:'文献',value:'papers',key:'papers'}]}]
const items=[{key:'1',label:'概览',children:'项目的概览信息'},{key:'2',label:'文件',children:'项目的文件信息'},{key:'3',label:'活动',children:'最近的活动记录'}]
const image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="240"><rect width="480" height="240" fill="#e4f0ec"/><circle cx="240" cy="120" r="65" fill="#467d5f"/><text x="240" y="128" text-anchor="middle" fill="white" font-size="24" font-family="sans-serif">Sage</text></svg>')
export default function Demo({id,disabled=false}:{id:string;disabled?:boolean}){
 const [open,setOpen]=useState(false),[value,setValue]=useState(''),[keys,setKeys]=useState<string[]>([]),[current,setCurrent]=useState(0)
 const ref=useRef<HTMLButtonElement>(null),box=useRef<HTMLDivElement>(null)
 const {token}=A.theme.useToken()
 const {message,notification}=A.App.useApp()
 const notify=()=>message.success('操作已触发')
 const overlay=<A.Form layout="vertical" onFinish={()=>{setOpen(false);message.success('校验通过')}}><A.Form.Item name="name" label="项目名称" rules={[{required:true,whitespace:true,message:'请输入项目名称'}]}><A.Input placeholder="请输入项目名称"/></A.Form.Item><A.Button htmlType="submit" type="primary">提交示例</A.Button></A.Form>
 switch(id){
 case 'Button':return <A.Space wrap><A.Button type="primary" onClick={notify}>主要操作</A.Button><A.Button onClick={notify}>次要操作</A.Button><A.Button type="dashed" onClick={notify}>虚线按钮</A.Button><A.Button type="text" onClick={notify}>文字按钮</A.Button><A.Button type="link" onClick={notify}>链接按钮</A.Button><A.Button danger onClick={notify}>危险操作</A.Button><A.Button loading>加载中</A.Button></A.Space>
 case 'FloatButton':return <div style={{height:120,position:'relative'}}><A.FloatButton style={{position:'absolute',insetInlineEnd:token.paddingLG,bottom:token.paddingLG}} onClick={notify}/></div>
 case 'Typography':return <><A.Typography.Title level={3}>清晰的表达，从文字开始</A.Typography.Title><A.Typography.Paragraph>正文用于传递完整信息。Sage 将字号、字重和颜色组织成可复用的规则。</A.Typography.Paragraph><A.Space><A.Typography.Text type="secondary">次要文字</A.Typography.Text><A.Typography.Text code>Token</A.Typography.Text><A.Typography.Text copyable>可复制的文字</A.Typography.Text></A.Space></>
 case 'Divider':return <>上方内容<A.Divider>分隔标题</A.Divider>下方内容</>
 case 'BorderBeam':return <A.BorderBeam><A.Card title="边框光效" style={{width:280}}>用于强调特定内容。</A.Card></A.BorderBeam>
 case 'Masonry':return <A.Masonry columns={3} gutter={token.paddingSM} items={[80,120,100,140,90,110].map((height,key)=>({key,data:height,children:<div className="demo-block" style={{height}}>内容 {key+1}</div>}))}/>
 case 'Listy':return <A.Listy rowKey="value" items={options} itemRender={item=><div style={{padding:token.padding}}>{item.label}</div>}/>
 case 'Flex':return <A.Flex gap={token.paddingSM} wrap>{options.map(o=><A.Button key={o.value}>{o.label}</A.Button>)}</A.Flex>
 case 'Grid':return <A.Row gutter={[token.padding,token.padding]}>{[8,8,8,12,12].map((n,i)=><A.Col span={n} key={i}><div className="demo-block">span {n}</div></A.Col>)}</A.Row>
 case 'Layout':return <A.Layout><A.Layout.Header style={{background:'var(--soft)',color:'var(--ink)'}}>Header</A.Layout.Header><A.Layout><A.Layout.Sider width={120} style={{background:'var(--soft)',color:'var(--ink)',padding:token.paddingLG}}>Sider</A.Layout.Sider><A.Layout.Content style={{padding:token.paddingLG}}>Content</A.Layout.Content></A.Layout></A.Layout>
 case 'Space':return <A.Space wrap size="large"><A.Button>操作一</A.Button><A.Button>操作二</A.Button><A.Button>操作三</A.Button></A.Space>
 case 'Splitter':return <A.Splitter style={{height:180,border:`${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`}}><A.Splitter.Panel defaultSize="35%" min="20%"><div className="demo-block">拖动分隔线</div></A.Splitter.Panel><A.Splitter.Panel><div className="demo-block">内容区</div></A.Splitter.Panel></A.Splitter>
 case 'Anchor':return <div ref={box} style={{height:240,overflow:'auto'}}><A.Anchor getContainer={()=>box.current!} items={[{key:'one',href:'#anchor-one',title:'概览'},{key:'two',href:'#anchor-two',title:'详情'}]}/><div id="anchor-one" style={{height:230,padding:token.paddingLG}}>概览</div><div id="anchor-two" style={{height:230,padding:token.paddingLG}}>详情</div></div>
 case 'Breadcrumb':return <A.Breadcrumb items={[{title:'工作台'},{title:'项目管理'},{title:'项目详情'}]}/>
 case 'Dropdown':return <A.Dropdown menu={{items:items.map(({key,label})=>({key,label})),onClick:notify}}><A.Button>悬停打开菜单</A.Button></A.Dropdown>
 case 'Menu':return <A.Menu style={{maxWidth:280}} defaultSelectedKeys={['1']} items={[...items.map(({key,label})=>({key,label})),{key:'more',label:'更多',children:[{key:'settings',label:'设置'}]}]}/>
 case 'Pagination':return <A.Pagination defaultCurrent={1} total={120} showSizeChanger showTotal={n=>`共 ${n} 条`}/>
 case 'Steps':return <><A.Steps current={current} items={[{title:'创建'},{title:'处理'},{title:'完成'}]}/><A.Button style={{marginTop:token.paddingLG}} onClick={()=>setCurrent((current+1)%3)}>下一步</A.Button></>
 case 'Tabs':return <A.Tabs items={items}/>
 case 'AutoComplete':return <A.AutoComplete style={{width:260}} options={options} placeholder="输入研究领域" filterOption={(q,o)=>String(o?.value).includes(q)}/>
 case 'Cascader':return <A.Cascader options={[{value:'science',label:'自然科学',children:options}]} placeholder="选择学科"/>
 case 'Checkbox':return <A.Checkbox.Group options={options.map(o=>o.value)} defaultValue={['生命科学']}/>
 case 'ColorPicker':return <A.ColorPicker defaultValue={token.colorPrimary} showText/>
 case 'DatePicker':return <A.Space wrap><A.DatePicker/><A.DatePicker.RangePicker/></A.Space>
 case 'Form':return overlay
 case 'Input':return <A.Space orientation="vertical" style={{width:'100%',maxWidth:360}}><A.Input placeholder="基本输入" allowClear/><A.Input.Password placeholder="密码"/><A.Input.TextArea placeholder="多行文本" showCount maxLength={200}/><A.Input status="error" placeholder="错误状态"/><A.Input status="warning" placeholder="警告状态"/></A.Space>
 case 'InputNumber':return <A.InputNumber min={0} max={100} defaultValue={24}/>
 case 'Mentions':return <A.Mentions style={{maxWidth:360}} placeholder="输入 @ 提及成员" options={['Sage','研究助理'].map(value=>({value,label:value}))}/>
 case 'Radio':return <A.Space orientation="vertical"><A.Radio.Group options={options} defaultValue="生命科学"/><A.Radio.Group options={options} defaultValue="生命科学" optionType="button"/></A.Space>
 case 'Rate':return <A.Rate allowHalf defaultValue={3.5}/>
 case 'Select':return <A.Space wrap><A.Select style={{width:200}} options={options} placeholder="选择学科"/><A.Select mode="multiple" style={{minWidth:260}} options={options} placeholder="多选学科" allowClear/></A.Space>
 case 'Slider':return <div style={{maxWidth:500}}><A.Slider defaultValue={40}/><A.Slider range defaultValue={[20,60]}/></div>
 case 'Switch':return <A.Space><A.Switch defaultChecked/><A.Switch checkedChildren="开启" unCheckedChildren="关闭"/><A.Switch loading/></A.Space>
 case 'TimePicker':return <A.TimePicker/>
 case 'Transfer':return <A.Transfer dataSource={options.map(o=>({key:o.value,title:o.label}))} targetKeys={keys} onChange={k=>setKeys(k.map(String))} render={i=>i.title!} titles={['可选','已选']}/>
 case 'TreeSelect':return <A.TreeSelect suffix={dropdownChevron} treeData={tree} treeDefaultExpandAll style={{width:260}} placeholder="选择资料" allowClear/>
 case 'Upload':return <A.Upload.Dragger disabled={disabled} beforeUpload={()=>false} multiple><p>点击或拖入文件</p><p className="muted">仅在本地展示文件列表，不上传至服务器。</p></A.Upload.Dragger>
 case 'Avatar':return <A.Space><A.Avatar size={token.controlHeightLG}>S</A.Avatar><A.Avatar shape="square">研</A.Avatar><A.Avatar.Group><A.Avatar>A</A.Avatar><A.Avatar>B</A.Avatar></A.Avatar.Group></A.Space>
 case 'Badge':return <A.Space size="large"><A.Badge count={5}><A.Avatar shape="square">S</A.Avatar></A.Badge><A.Badge status="success" text="已完成"/><A.Badge status="processing" text="处理中"/></A.Space>
 case 'Calendar':return <div style={{maxWidth:700}}><A.Calendar fullscreen={false}/></div>
 case 'Card':return <A.Card title="项目卡片" extra={<A.Button type="link" onClick={notify}>查看</A.Button>} style={{maxWidth:360}}>项目内容、说明与相关操作。</A.Card>
 case 'Carousel':return <A.Carousel arrows>{['研究','探索','发现'].map(s=><div key={s}><div className="demo-block" style={{height:160,display:'grid',placeItems:'center'}}>{s}</div></div>)}</A.Carousel>
 case 'Collapse':return <A.Collapse items={items} defaultActiveKey={['1']}/>
 case 'Descriptions':return <A.Descriptions bordered column={2} items={[{key:'1',label:'项目名称',children:'单细胞分析'},{key:'2',label:'状态',children:<A.Tag color="success">已完成</A.Tag>},{key:'3',label:'说明',children:'示例项目信息',span:2}]}/>
 case 'Empty':return <A.Empty description="暂时没有数据"/>
 case 'Image':return <A.Image width={240} src={image} alt="Sage 几何示例图"/>
 case 'List':return <><A.Alert type="warning" title="旧版 List 已弃用，新项目优先使用 Listy。" style={{marginBottom:token.padding}}/><A.List bordered dataSource={options} renderItem={o=><A.List.Item>{o.label}</A.List.Item>}/></>
 case 'Popover':return <A.Popover title="项目说明" content="这里展示补充信息" trigger="click"><A.Button>点击查看详情</A.Button></A.Popover>
 case 'QRCode':return <A.QRCode value="https://ant.design"/>
 case 'Segmented':return <A.Segmented options={['日','周','月']}/>
 case 'Statistic':return <A.Space size={token.marginXXL}><A.Statistic title="样本数量" value={1280}/><A.Statistic title="完成比例" value={86.5} suffix="%"/></A.Space>
 case 'Table':return <><A.Input.Search placeholder="筛选学科" value={value} onChange={e=>setValue(e.target.value)} style={{width:260,marginBottom:token.padding}}/><A.Table rowSelection={{}} size="middle" rowKey="value" dataSource={options.filter(o=>o.label.includes(value))} columns={[{title:'名称',dataIndex:'label',sorter:(a,b)=>a.label.localeCompare(b.label)},{title:'状态',render:()=> <A.Tag color="success">已就绪</A.Tag>}]} pagination={{pageSize:2}}/></>
 case 'Tag':return <A.Space wrap>{['default','success','processing','warning','error'].map(c=><A.Tag color={c} key={c}>{c}</A.Tag>)}<A.Tag closable>可关闭标签</A.Tag></A.Space>
 case 'Timeline':return <A.Timeline items={[{title:'创建项目',content:'初始化资料'},{title:'分析数据',content:'处理中'},{title:'完成',content:'等待结果'}]}/>
 case 'Tooltip':return <A.Tooltip title="补充说明文字"><A.Button>悬停查看提示</A.Button></A.Tooltip>
 case 'Tour':return <><A.Button ref={ref} onClick={()=>setOpen(true)}>开始引导</A.Button><A.Tour open={open} onClose={()=>setOpen(false)} steps={[{title:'示例操作',description:'这里是操作入口。',target:()=>ref.current!}]}/></>
 case 'Tree':return <A.Tree checkable defaultExpandAll treeData={tree}/>
 case 'Alert':return <A.Space orientation="vertical" style={{width:'100%'}}>{(['success','info','warning','error'] as const).map(type=><A.Alert key={type} type={type} title={{success:'保存成功',info:'信息提示',warning:'请检查内容',error:'操作失败'}[type]} showIcon closable/>)}</A.Space>
 case 'Drawer':return <><A.Button onClick={()=>setOpen(true)}>打开抽屉</A.Button><A.Drawer title="项目详情" open={open} onClose={()=>setOpen(false)}>{overlay}</A.Drawer></>
 case 'Modal':return <><A.Button type="primary" onClick={()=>setOpen(true)}>打开对话框</A.Button><A.Modal title="新建项目" open={open} onCancel={()=>setOpen(false)} footer={null}>{overlay}</A.Modal></>
 case 'Message':return <A.Space wrap>{(['success','info','warning','error','loading'] as const).map(t=><A.Button key={t} onClick={()=>message[t](`${t} 消息示例`)}>{t}</A.Button>)}</A.Space>
 case 'Notification':return <A.Button onClick={()=>notification.info({title:'任务提醒',description:'这里是通知的补充说明。'})}>显示通知</A.Button>
 case 'Popconfirm':return <A.Popconfirm title="确定删除此示例？" description="这只是交互演示，不会删除真实数据。" onConfirm={notify}><A.Button danger>删除示例</A.Button></A.Popconfirm>
 case 'Progress':return <A.Space wrap size="large"><A.Progress type="circle" percent={68}/><A.Progress type="circle" percent={100}/><A.Progress type="circle" percent={35} status="exception"/></A.Space>
 case 'Result':return <A.Result status="success" title="任务完成" subTitle="你的操作已成功处理。"/>
 case 'Skeleton':return <A.Skeleton active avatar paragraph={{rows:3}}/>
 case 'Spin':return <A.Spin description="正在加载"><div className="demo-block" style={{height:150}}>示例内容</div></A.Spin>
 case 'Watermark':return <A.Watermark content="Sage 示例"><div style={{height:200}}/></A.Watermark>
 case 'Affix':return <div ref={box} style={{height:180,overflow:'auto',border:`${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`}}><div style={{padding:token.paddingLG,height:500}}><A.Affix target={()=>box.current} offsetTop={0}><A.Button type="primary">容器内固定</A.Button></A.Affix><p>在此区域内滚动查看效果。</p></div></div>
 case 'App':return <A.Alert title="应用上下文" description="本站的消息、通知和弹窗通过 App 上下文共享 Sage 主题。进入对应组件页可操作验证。" type="info" showIcon/>
 case 'ConfigProvider':return <A.Space orientation="vertical"><A.Alert title="主题与配置入口" description="顶部亮暗切换通过 ConfigProvider 将 Sage 主题应用到全部组件。此处演示局部尺寸配置。"/><A.ConfigProvider componentSize="small"><A.Button>局部小尺寸按钮</A.Button></A.ConfigProvider></A.Space>
 default:return <A.Empty description="此组件尚未添加示例"/>
 }
}

