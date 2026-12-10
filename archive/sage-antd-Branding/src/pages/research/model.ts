export type Project={id:string;name:string;field:string;description:string}
export type Task={id:string;name:string;prompt:string;projectId:string;frequency:string;time:string;enabled:boolean}
export type Chat={id:string;role:'user'|'assistant';text:string;status?:'running'|'done'|'stopped';tick?:number}
export const initialProjects:Project[]=[
 {id:'tcell',name:'T 细胞耗竭机制',field:'生命科学',description:'探索肿瘤微环境中 T 细胞状态变化，整理研究假设与验证路径。'},
 {id:'singlecell',name:'单细胞数据分析',field:'数据分析',description:'整理样本、分析流程与结果解释。'},
 {id:'protein',name:'蛋白质结构研究',field:'结构生物学',description:'汇总结构信息和候选实验方案。'},
]
export const initialTasks:Task[]=[{id:'weekly',name:'每周文献追踪',prompt:'整理本周 T 细胞耗竭相关研究，生成阅读清单。',projectId:'tcell',frequency:'每周一',time:'09:00',enabled:true}]
export const seedQuestion='帮我梳理肿瘤微环境中 T 细胞耗竭的研究思路，形成一份可以继续讨论的提纲。'
export function answer(question:string){return `围绕「${question}」，我整理了一份讨论提纲。\n\n先明确研究问题\n将“细胞状态的变化”和“变化背后的调控因素”分开讨论。先约定研究对象、样本背景与比较条件，再决定需要哪些证据。\n\n建议从三个方向展开\n• 状态刻画：结合转录特征、表型与功能读出，避免用单一标志物定义状态。\n• 因素比较：区分细胞内在调控与微环境影响，明确对照和潜在混杂因素。\n• 验证路径：先列出可证伪的假设，再匹配分析方法和实验读出。\n\n下一步\n你可以补充研究对象、现有数据或希望聚焦的问题，我们再把提纲细化为比较表和验证计划。\n\n以上为预设演示内容，未执行真实文献检索，不作为科研结论。`}
export const initialThreads:Record<string,Chat[]>={tcell:[{id:'seed-user',role:'user',text:seedQuestion},{id:'seed-answer',role:'assistant',text:answer(seedQuestion),status:'done',tick:200}]}
export function load<T>(key:string,fallback:T):T{try{const value=localStorage.getItem(key);return value?JSON.parse(value) as T:fallback}catch{return fallback}}

