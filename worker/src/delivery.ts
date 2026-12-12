import { formatAnswer, type TextPayload } from './formatting.ts';
import { splitText } from './telegram.ts';

export interface DeliveryPart {
  method: 'rich' | 'entities' | 'plain';
  payload: string | TextPayload;
  fallback: DeliveryPart[];
  messageId?: number;
}
export interface DeliveryPlan { version: 1; parts: DeliveryPart[] }

export function planDelivery(text: string, rich: boolean, legacy = false): DeliveryPlan {
  if (legacy) return { version: 1, parts: splitText(text).map(payload=>({method:'plain',payload,fallback:[]})) };
  return {version:1,parts:formatAnswer(text,rich).parts.flatMap(part=>{
    const fallback: DeliveryPart[]=part.fallback.map(payload=>({method:'entities',payload,fallback:[{method:'plain',payload:payload.text,fallback:[]}]}));
    return part.html ? [{method:'rich' as const,payload:part.html,fallback}] : fallback;
  })};
}
