import React, { useState, type ReactNode } from 'react';

export type RemoteImageStatus = 'loading' | 'loaded' | 'failed';

/** 判断地址是否为内联 `data:` URL（无网络往返，可直接按已加载态处理）。 */
export function isInlineDataUrl(src: string): boolean {
    return src.trimStart().toLowerCase().startsWith('data:');
}

export interface RemoteImageProps {
    /** 远端地址；缺省或加载失败时显示 fallback。 */
    readonly src?: string;
    readonly alt: string;
    readonly fallback: ReactNode;
    readonly className?: string;
    /** Keep the local mark visible while a remote model icon is loading. */
    readonly fallbackWhileLoading?: boolean;
    /** 透传给 `<img>`；需要阻止拖拽的图标调用方传 false。 */
    readonly draggable?: boolean;
    /** 自定义展示结构，接收默认内容（图片或 fallback）和加载状态；无地址时为 failed。 */
    readonly render?: (
        image: ReactNode,
        status: RemoteImageStatus
    ) => ReactNode;
}

function RemoteImageAttempt({
    src,
    alt,
    fallback,
    className,
    fallbackWhileLoading = false,
    draggable,
    render,
}: RemoteImageProps & { readonly src: string }): React.JSX.Element {
    const [status, setStatus] = useState<RemoteImageStatus>(() =>
        // Inline data: URLs have no network round-trip: start loaded so
        // `fallbackWhileLoading` does not flash the fallback first.
        isInlineDataUrl(src) ? 'loaded' : 'loading'
    );
    const probing = fallbackWhileLoading && status === 'loading';
    const image =
        status === 'failed' ? (
            fallback
        ) : (
            <>
                {probing ? fallback : null}
                <img
                    src={src}
                    alt={alt}
                    className={className}
                    draggable={draggable}
                    referrerPolicy="no-referrer"
                    style={probing ? { display: 'none' } : undefined}
                    onLoad={
                        fallbackWhileLoading || render
                            ? () => setStatus('loaded')
                            : undefined
                    }
                    onError={() => setStatus('failed')}
                />
            </>
        );
    return <>{render ? render(image, status) : image}</>;
}

/**
 * 第三方远端图片（头像、工具图标）：固定不带 Referer，加载失败回退到 fallback；
 * 换一个地址即重新尝试（失败状态随 src 重置）。
 */
export function RemoteImage({
    src,
    ...props
}: RemoteImageProps): React.JSX.Element {
    if (!src) {
        return (
            <>
                {props.render
                    ? props.render(props.fallback, 'failed')
                    : props.fallback}
            </>
        );
    }
    return <RemoteImageAttempt key={src} src={src} {...props} />;
}
