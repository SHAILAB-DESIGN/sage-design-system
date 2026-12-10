import { useRef, useState } from 'react';
import {
    AlertTriangleIcon,
    CheckCircle2Icon,
    DownloadIcon,
    FileCode2Icon,
} from '@inkstone/icons';
import { Button, Callout, Tag, Upload } from '@inkstone/ui';
import {
    analyzeHtml,
    createComplianceExport,
    type ComplianceExportFormat,
    type HtmlFinding,
    type HtmlReport,
} from './html-compliance';
import styles from './app.module.css';

const MAX_FILE_SIZE = 2 * 1024 * 1024;

type InspectionStatus = 'idle' | 'reading' | 'done' | 'error';

function resultTitle(report: HtmlReport): string {
    if (report.errors) return `发现 ${report.errors} 处错误、${report.warnings} 处需复核`;
    if (report.warnings) return `未发现错误，${report.warnings} 处需复核`;
    return '未发现当前规则覆盖的问题';
}

export default function ComplianceView(): React.JSX.Element {
    const [status, setStatus] = useState<InspectionStatus>('idle');
    const [fileName, setFileName] = useState('');
    const [error, setError] = useState('');
    const [report, setReport] = useState<HtmlReport | null>(null);
    const [exportFeedback, setExportFeedback] = useState('');
    const requestId = useRef(0);

    async function inspectFile(file: File): Promise<void> {
        const currentRequest = ++requestId.current;
        setFileName(file.name);
        setError('');
        setReport(null);
        setExportFeedback('');
        if (!/\.html?$/i.test(file.name)) {
            setStatus('error');
            setError('仅支持 .html 或 .htm 文件。');
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            setStatus('error');
            setError('文件超过 2 MB，请拆分为单个页面或移除无关资源后重试。');
            return;
        }
        setStatus('reading');
        try {
            const html = await file.text();
            const nextReport = analyzeHtml(html);
            if (requestId.current !== currentRequest) return;
            setReport(nextReport);
            setStatus('done');
        } catch (reason) {
            if (requestId.current !== currentRequest) return;
            setStatus('error');
            setError(reason instanceof Error ? reason.message : '文件读取失败，请确认文件编码后重试。');
        }
    }

    function downloadReport(format: ComplianceExportFormat): void {
        if (!report) return;
        try {
            const exported = createComplianceExport(report, fileName, format);
            const baseName = fileName.replace(/\.html?$/i, '').replace(/[\\/:*?"<>|]/g, '-') || 'html-page';
            const downloadName = `${baseName}-compliance-report.${exported.extension}`;
            const content = exported.extension === 'md' ? `\uFEFF${exported.content}` : exported.content;
            const href = URL.createObjectURL(new Blob([content], { type: exported.mimeType }));
            const link = document.createElement('a');
            link.href = href;
            link.download = downloadName;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.setTimeout(() => URL.revokeObjectURL(href), 1000);
            setExportFeedback(`已创建 ${downloadName} 的下载任务，请在浏览器下载目录中查看。`);
        } catch {
            setExportFeedback('导出失败，请检查浏览器下载权限后重试。');
        }
    }

    const modules = report
        ? [...report.findings.reduce((groups, finding) => {
            const items = groups.get(finding.module) ?? [];
            items.push(finding);
            groups.set(finding.module, items);
            return groups;
        }, new Map<string, HtmlFinding[]>())]
        : [];

    return (
        <div className={styles.complianceWorkspace}>
            <section className={styles.uploadSection} aria-labelledby="html-upload-title">
                <div className={styles.uploadHeading}>
                    <h2 id="html-upload-title">上传 HTML 文件</h2>
                    <p>检查组件替代、图标来源、视觉值、字号与基础可访问性；同类问题按组件和模块合并。</p>
                </div>
                <Upload.Dragger
                    rootClassName={styles.htmlUpload}
                    accept=".html,.htm,text/html"
                    aria-label="上传 HTML 文件"
                    disabled={status === 'reading'}
                    multiple={false}
                    maxCount={1}
                    showUploadList={false}
                    beforeUpload={file => {
                        void inspectFile(file);
                        return false;
                    }}
                >
                    <div className={styles.uploadContent}>
                        <FileCode2Icon aria-hidden="true" />
                        <strong>{status === 'reading' ? '正在读取并检查…' : '点击选择或拖拽 HTML 文件到这里'}</strong>
                        <span>支持 .html / .htm，单文件不超过 2 MB。文件仅在当前浏览器本地解析，不会上传。</span>
                    </div>
                </Upload.Dragger>

                {status === 'error' ? (
                    <div className={styles.uploadFeedback}>
                        <Callout tone="error" title="无法检查此文件">{error}</Callout>
                    </div>
                ) : null}

                {report ? (
                    <section className={styles.uploadResults} aria-label={`${fileName} 的检查结果`} aria-live="polite">
                        <div className={styles.resultSummary}>
                            <div className={report.errors ? styles.resultSummaryIconError : styles.resultSummaryIconSuccess}>
                                {report.errors ? <AlertTriangleIcon /> : <CheckCircle2Icon />}
                            </div>
                            <div className={styles.resultSummaryBody}>
                                <h2>{resultTitle(report)}</h2>
                                <p>{fileName} · 扫描 {report.elementsScanned} 个元素 · 结果按模块与组件归类</p>
                            </div>
                            <div className={styles.resultActions} aria-label="导出检查结果">
                                <Button variant="secondary" size="sm" icon={<DownloadIcon />} onClick={() => downloadReport('markdown')}>
                                    导出修复报告
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => downloadReport('json')}>
                                    导出 JSON
                                </Button>
                            </div>
                        </div>
                        {exportFeedback ? <p className={styles.exportFeedback} role="status">{exportFeedback}</p> : null}

                        {report.findings.length ? (
                            <div className={styles.resultModuleList}>
                                {modules.map(([moduleName, findings]) => (
                                    <section key={moduleName} className={styles.resultModule}>
                                        <div className={styles.resultModuleHeading}>
                                            <h3>{moduleName}</h3>
                                            <Tag>{findings.reduce((sum, item) => sum + item.occurrences, 0)} 处</Tag>
                                        </div>
                                        <div className={styles.resultFindingList}>
                                            {findings.map(finding => (
                                                <article key={finding.id} className={styles.resultFinding}>
                                                    <AlertTriangleIcon aria-hidden="true" />
                                                    <div className={styles.resultFindingBody}>
                                                        <div className={styles.resultFindingTitle}>
                                                            <strong>{finding.component}</strong>
                                                            <Tag>{finding.severity === 'error' ? '错误' : '需复核'}</Tag>
                                                            {finding.occurrences > 1 ? <span>{finding.occurrences} 处同类问题</span> : null}
                                                        </div>
                                                        <p>{finding.message}</p>
                                                        <div className={styles.resultTargets}>
                                                            <span>定位</span>
                                                            {finding.targets.map(target => <code key={target}>{target}</code>)}
                                                            {finding.occurrences > finding.targets.length ? <span>等 {finding.occurrences} 处</span> : null}
                                                        </div>
                                                        <p className={styles.resultRecommendation}>修复建议：{finding.recommendation}</p>
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    </section>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.resultSuccess}>
                                <CheckCircle2Icon />
                                <div>
                                    <strong>本次静态初筛未发现问题</strong>
                                    <p>这不代表组件源码、交互行为或完整无障碍已经通过认证。</p>
                                </div>
                            </div>
                        )}
                        <p className={styles.resultBoundary}>静态 HTML 只能检查可见代码证据；真实组件导入、Props、交互和完整设计验收仍需在项目中复核。</p>
                    </section>
                ) : null}
            </section>
        </div>
    );
}
