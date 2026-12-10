import { useState, type ReactNode } from 'react';
import { PillTabs } from '@inkstone/ui';
import { CheckCircle2Icon, XCircleIcon } from '@inkstone/icons';
import content from './content.json';
import { ipAsset } from './assets';
import styles from './ip.module.css';

export function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
    return <section id={`ip-${id}`} className={styles.section} aria-labelledby={`ip-title-${id}`}><header className={styles.heading}><h2 id={`ip-title-${id}`}>{title}</h2>{description && <p>{description}</p>}</header>{children}</section>;
}
export function Cards({ items, columns = 2 }: { items: string[][]; columns?: 2 | 3 }) {
    return <div className={columns === 3 ? styles.three : styles.two}>{items.map(([title, description]) => <article className={styles.softCard} key={title}><h3>{title}</h3><p>{description}</p></article>)}</div>;
}
export function RuleList({ items, illustrations }: { items: string[][]; illustrations?: Record<string, ReactNode> }) {
    return <dl className={styles.ruleList}>{items.map(([title, text]) => <div key={title}>
        <dt>{title}</dt>
        <dd><p>{text}</p>{illustrations?.[title]}</dd>
    </div>)}</dl>;
}
export function RuleTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
    return <div className={styles.tableWrap}><table><thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, i) => i === 0 ? <th scope="row" key={i}>{cell}</th> : <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
export function Comparison({ yesTitle = '建议使用', yes, noTitle = '不建议使用', no }: { yesTitle?: string; yes: string[]; noTitle?: string; no: string[] }) {
    return <div className={styles.two}>{[[yesTitle, yes, true], [noTitle, no, false]].map(([title, items, positive]) => {
        const Icon = positive ? CheckCircle2Icon : XCircleIcon;
        return <article key={String(title)} className={`${styles.comparison} ${positive ? styles.positive : styles.negative}`}><h3><Icon aria-hidden="true" />{String(title)}</h3><ul>{(items as string[]).map(item => <li key={item}><Icon aria-hidden="true" /><span>{item}</span></li>)}</ul></article>;
    })}</div>;
}
export function Applications() {
    const d = content.applications;
    const [active, setActive] = useState('product');
    const scenes = [
            { key: 'product', label: '产品应用', children: <>
                <details className={styles.disclosure}><summary>产品中的使用边界</summary><div className={styles.disclosureBody}>
                <Comparison yes={['首页问候、新手引导与对话身份', '任务等待、轻量空状态与非阻断式反馈']} no={d.boundary.noItems} /></div></details>
                <h3 className={styles.subheading}>场景与形象选择</h3><RuleTable {...d.product} />
                <details className={styles.disclosure}><summary>尺寸分级与同屏约束</summary><div className={styles.disclosureBody}><RuleList items={d.productSizes} /></div></details>
            </> },
            { key: 'operations', label: '运营传播', children: <>
                <details className={styles.disclosure}><summary>运营传播中的使用边界</summary><div className={styles.disclosureBody}>
                <Comparison yes={['品牌活动、课程社群、节日专题与官网叙事', '与传播主题相关的周边及线下体验']} no={['严肃公告、合规声明与争议说明', '与角色无关的装饰堆叠，或遮挡标题与核心信息']} /></div></details>
                <h3 className={styles.subheading}>场景与风格选择</h3><RuleTable {...d.operations} />
                <details className={styles.disclosure}><summary>{d.channels.title}</summary><div className={styles.disclosureBody}><RuleTable {...d.channels} /></div></details>
            </> },
    ];
    return <Section id="applications" title={d.title}>
        <PillTabs className={styles.applicationTabs} aria-label="应用场景分类" value={active}
            onValueChange={setActive} items={scenes.map(({ key, label }) => ({ value: key, label }))} />
        {scenes.map(({ key, label, children }) => <div key={key} role="region" aria-label={label} hidden={active !== key}>
            {children}
        </div>)}
    </Section>;
}
export function Cases() {
    const { title, items } = content.cases;
    return <Section id="resources" title={title}>
        <div className={styles.two}>
            {items.map(item => <article className={styles.assetCard} key={item.title}>
                <figure className={styles.assetFigure}>
                    <img src={ipAsset(item.image)} alt={item.alt} loading="lazy" />
                </figure>
                <div className={styles.assetCopy}>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                </div>
            </article>)}
        </div>
    </Section>;
}
