import React from 'react';
import { parseFormattedTextToHtml } from '../utils/khmerUtils';

/**
 * Rule 12 & 14: Renders formatted Khmer text (**bold** and ==moul==) inside A4 sheets
 * without raw browser text-align:justify distortion.
 */
export default function KhmerJustifiedText({
  text,
  noIndent = false,
  className = '',
  style = {}
}) {
  if (!text) return null;
  const paragraphs = String(text).split(/\n+/);

  return (
    <>
      {paragraphs.map((para, idx) => (
        <div
          key={idx}
          className={`oa-a4-paragraph ${noIndent ? 'continuationNoIndent' : ''} ${className}`}
          style={style}
          dangerouslySetInnerHTML={{
            __html: parseFormattedTextToHtml(para)
          }}
        />
      ))}
    </>
  );
}

