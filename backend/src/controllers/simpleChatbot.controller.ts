import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/AppError';
import OpenAI from 'openai';
import prisma from '../utils/prisma';
import { MAX_REPLY_TOKENS } from '../constants/aiLimits';

const openai = new OpenAI();

const SYSTEM_PROMPT = `You are KitbookLM AI, a helpful, friendly, and knowledgeable assistant.
You help users with any questions they have — whether it's studying, coding, general knowledge, or anything else.
Be clear, concise, and conversational. Use markdown formatting where helpful (bullet points, code blocks, bold text, etc.).`;

// POST /api/chatbot/message
export const chatbotMessage = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const { message, chatId } = req.body;
  if (!message?.trim()) throw new AppError('Message is required', 400);

  // 1. Resolve or create chat session
  let chat;
  let existingMessages: { role: string; content: string }[] = [];
  if (chatId) {
    // The message history gives the AI its context
    [chat, existingMessages] = await Promise.all([
      prisma.chat.findFirst({ where: { id: chatId, userId } }),
      prisma.message.findMany({
        where: { chatId, chat: { userId } },
        orderBy: { createdAt: 'desc' },
        take: 40, // Last 40 messages for context
        select: { role: true, content: true },
      }),
    ]);
    if (!chat) throw new AppError('Chat session not found', 404);
  } else {
    // Auto-generate a title from first message (truncated)
    const title = message.slice(0, 60) + (message.length > 60 ? '...' : '');
    chat = await prisma.chat.create({ data: { title, userId } });
  }

  // 2. Build OpenAI messages from DB history, oldest first
  const historyMessages = existingMessages.reverse().map((m) => ({
    role: (m.role === 'USER' ? 'user' : 'assistant') as 'user' | 'assistant',
    content: m.content,
  }));

  // 3. Save the user message while the AI is generating its reply
  const [userMessage, completion] = await Promise.all([
    prisma.message.create({
      data: { role: 'USER', content: message, chatId: chat.id },
    }),
    openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...historyMessages,
        { role: 'user', content: message },
      ],
      temperature: 0.7,
      max_completion_tokens: MAX_REPLY_TOKENS.chat,
    }),
  ]);

  const { message: aiReply, finish_reason } = completion.choices[0];
  let reply = aiReply.content || 'I could not generate a response.';
  if (finish_reason === 'length') {
    const isInsideCode = (reply.match(/^```/gm) || []).length % 2 === 1;
    reply += `${isInsideCode ? '\n```' : ''}\n\n… Reply cut short. Send "continue" for the rest.`;
  }

  // 4. Save AI reply and update chat timestamp
  const [aiMessage] = await Promise.all([
    prisma.message.create({
      data: { role: 'AI', content: reply, chatId: chat.id, parentId: userMessage.id },
    }),
    prisma.chat.update({ where: { id: chat.id }, data: { updatedAt: new Date() } }),
  ]);

  res.status(200).json({
    status: 'success',
    data: { chatId: chat.id, userMessage, aiMessage, reply },
  });
});

// GET /api/chatbot/chats — list all chats for user
export const getUserChats = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const chats = await prisma.chat.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  res.status(200).json({ status: 'success', data: chats });
});

// GET /api/chatbot/chats/:chatId — get full chat with messages
export const getChatMessages = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const chatId = req.params.chatId as string;
  const [chat, messages] = await Promise.all([
    prisma.chat.findFirst({ where: { id: chatId, userId } }),
    prisma.message.findMany({ where: { chatId, chat: { userId } }, orderBy: { createdAt: 'asc' } }),
  ]);

  if (!chat) throw new AppError('Chat not found', 404);

  res.status(200).json({ status: 'success', data: { ...chat, messages } });
});

// DELETE /api/chatbot/chats/:chatId
export const deleteChat = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const chatId = req.params.chatId as string;
  // Cascade deletes messages due to schema onDelete: Cascade
  const { count } = await prisma.chat.deleteMany({ where: { id: chatId, userId } });
  if (count === 0) throw new AppError('Chat not found', 404);

  res.status(200).json({ status: 'success', message: 'Chat deleted' });
});
