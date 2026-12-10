import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, ConfigProvider, Input, Select, Skeleton, Space, Tag, Typography, theme } from 'antd'
import { Icon } from '../icons/Icon'
const Demo=lazy(()=>import('./Demo'))

// Inline compositions for overlays: never mount portals or trigger actions in the directory.
function Thumbnail({id}:{id:string}){
 const {token}=theme.useToken()
 switch(id){
 case 'Button':return <Space wrap><Button type="primary">主要操作</Button><Button>普通按钮</Button><Button type="link">链接</Button></Space>
 case 'Typography':return <><Typography.Title level={4}>让研究，持续向前。</Typography.Title><Typography.Text>清晰的正文与信息层级</Typography.Text><br/><Typography.Text type="secondary">辅助说明 · Sage Design</Typography.Text></>
 case 'Input':return <Space orientation="vertical" style={{width:'100%'}}><Input placeholder="输入项目名称"/><Input prefix={<Icon name="search" size={token.fontSize}/>} placeholder="搜索研究资料"/></Space>
 case 'Form':return <Space orientation="vertical" style={{width:'100%'}}><Typography.Text>项目名称</Typography.Text><Input placeholder="例如：单细胞分析"/><Button type="primary">创建项目</Button></Space>
 case 'Select':return <Select style={{width:'100%'}} defaultValue="生命科学" options={[{value:'生命科学',label:'生命科学'},{value:'化学',label:'化学'}]}/>
 case 'Alert':return <Space orientation="vertical" style={{width:'100%'}}><Alert type="info" title="研究资料已更新" showIcon/><Alert type="success" title="保存成功" showIcon/></Space>
 case 'Modal':return <div className="catalog-overlay-stage"><Card size="small" title="新建项目" extra={<Icon name="close" size={token.fontSize}/>}><Input placeholder="项目名称"/><div className="catalog-overlay-actions"><Button size="small">取消</Button><Button size="small" type="primary">创建</Button></div></Card></div>
 case 'Drawer':return <div className="catalog-overlay-stage catalog-drawer-stage"><Card size="small" title="项目详情" extra={<Icon name="close" size={token.fontSize}/>}><Skeleton title={false} paragraph={{rows:2}}/><Tag>研究中</Tag></Card></div>
 case 'Dropdown':return <div className="catalog-popup-sample"><div>查看详情</div><div className="catalog-popup-selected">编辑项目</div><div>复制链接</div></div>
 case 'Popover':return <Card size="small" title="项目说明"><Typography.Text type="secondary">补充信息与相关操作</Typography.Text></Card>
 case 'Tooltip':return <Space orientation="vertical" align="center"><div className="catalog-tooltip-sample">补充说明文字</div><Button>悬停查看提示</Button></Space>
 case 'Popconfirm':return <Card size="small"><Space><Icon name="warning" size={token.fontSizeLG}/><Typography.Text>确定删除此项目？</Typography.Text></Space><div className="catalog-overlay-actions"><Button size="small">取消</Button><Button size="small" type="primary">确定</Button></div></Card>
 case 'Message':return <div className="catalog-message-sample"><Icon name="success" size={token.fontSizeHeading5}/>已成功保存修改</div>
 case 'Notification':return <Card size="small" title={<Space><Icon name="info" size={token.fontSizeLG}/>任务已完成</Space>} extra={<Icon name="close" size={token.fontSize}/>}><Typography.Text type="secondary">研究报告已生成，可前往查看。</Typography.Text></Card>
 case 'Tour':return <Card size="small" title="开始你的研究"><Typography.Text type="secondary">创建项目，整理研究资料。</Typography.Text><div className="catalog-overlay-actions"><Typography.Text type="secondary">1 / 3</Typography.Text><Button type="primary" size="small">下一步</Button></div></Card>
 case 'App':return <Space orientation="vertical" align="center"><Icon name="library" size={token.fontSizeHeading3}/><Typography.Text>消息 · 通知 · 弹窗</Typography.Text><Tag>共享应用上下文</Tag></Space>
 case 'ConfigProvider':return <Space orientation="vertical" align="center"><Space><Button size="small">小</Button><Button>标准</Button><Button size="large">大</Button></Space><Typography.Text type="secondary">统一主题与尺寸</Typography.Text></Space>
 case 'Affix':return <div className="catalog-affix-sample"><Button type="primary" size="small">固定操作</Button><Skeleton title={false} paragraph={{rows:2}}/></div>
 case 'Upload':return <div className="catalog-upload-sample"><Icon name="folder" size={token.fontSizeHeading3}/><Typography.Text>点击或拖入文件</Typography.Text></div>
 default:return <Demo id={id}/>
 }
}
export default function CatalogPreview({id}:{id:string}){
 const ref=useRef<HTMLDivElement>(null),[visible,setVisible]=useState(false)
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){setVisible(true);observer.disconnect()}},{rootMargin:'200px'})
  if(ref.current)observer.observe(ref.current)
  return()=>observer.disconnect()
 },[])
 return <div ref={ref} className="catalog-preview" inert aria-hidden="true"><div className="catalog-preview-inner"><ConfigProvider componentSize="middle"><Suspense fallback={<Skeleton paragraph={{rows:2}}/>}>{visible?<Thumbnail id={id}/>:<Skeleton paragraph={{rows:2}}/>}</Suspense></ConfigProvider></div></div>
}

