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
                <div className={styles.boundaryBox}>
                <Comparison yes={d.boundary.yesItems.slice(0, 2)} no={d.boundary.noItems} /></div>
                <h3 className={styles.subheading}>各场景怎么用</h3><RuleTable {...d.product} />
                <details className={styles.disclosure}><summary>尺寸与数量</summary><div className={styles.disclosureBody}><RuleList items={d.productSizes} /></div></details>
            </> },
            { key: 'operations', label: '运营传播', children: <>
                <div className={styles.boundaryBox}>
                <Comparison yes={['活动海报、课程社群、节日与官网专题配图', '与活动主题相关的周边和线下物料']} no={['严肃公告、合规声明和争议说明', '仅为装饰而放置书生，或遮挡标题、正文和数据']} /></div>
                <h3 className={styles.subheading}>各场景怎么用</h3><RuleTable {...d.operations} />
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
