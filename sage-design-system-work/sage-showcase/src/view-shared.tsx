import type { ReactNode } from 'react';
import styles from './app.module.css';

export type ViewId = 'overview' | 'brand' | 'ip' | 'research' | 'components' | 'tokens' | 'theme-config' | 'with-ai' | 'patterns' | 'compliance';

export function SectionHeading({
    id,
    title,
    description,
    action,
}: {
    id?: string;
    title: string;
    description?: string;
    action?: ReactNode;
}): React.JSX.Element {
    return (
        <div className={styles.sectionHeading}>
            <div>
                <h2 id={id}>{title}</h2>
                {description ? <p className={styles.sectionDescription}>{description}</p> : null}
            </div>
            {action ? <div className={styles.sectionAction}>{action}</div> : null}
        </div>
    );
}
