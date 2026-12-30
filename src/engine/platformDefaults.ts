import type {PlatformMockupKind} from './types';

/** Owner default for generic chatbot examples; explicit compatibility examples keep their platform. */
export const PRIMARY_CHAT_PLATFORM = {
  kind: 'chatgpt', name: 'ChatGPT', domain: 'chatgpt.com',
} as const satisfies {kind:PlatformMockupKind;name:string;domain:string};
