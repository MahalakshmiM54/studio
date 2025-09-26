'use client';

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Message } from './omniscient-ai-container';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Copy, ExternalLink, ThumbsDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/card';
import { Separator } from '../ui/separator';

type ChatBubbleProps = {
  message: Message;
  onCorrect: (messageId: string) => void;
};

export function ChatBubble({ message, onCorrect }: ChatBubbleProps) {
  const { toast } = useToast();
  const isBot = message.role === 'bot';
  const avatarData = isBot
    ? PlaceHolderImages.find((img) => img.id === 'bot-avatar')
    : PlaceHolderImages.find((img) => img.id === 'user-avatar');

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    toast({ title: 'Copied to clipboard!' });
  };

  return (
    <div className={`flex items-start gap-3 my-4 ${isBot ? '' : 'flex-row-reverse'}`}>
      <Avatar>
        <AvatarImage src={avatarData?.imageUrl} alt={avatarData?.description} data-ai-hint={avatarData?.imageHint} />
        <AvatarFallback>{isBot ? 'AI' : 'U'}</AvatarFallback>
      </Avatar>
      <Card className={`max-w-[80%] ${isBot ? 'bg-secondary' : 'bg-primary text-primary-foreground'}`}>
        <CardContent className="p-4 text-sm whitespace-pre-wrap">
          <p>{message.text}</p>
        </CardContent>
        {isBot && (
          <>
            <Separator />
            <CardFooter className="p-2 justify-end gap-1">
              {message.source && (
                <Button variant="ghost" size="icon" asChild>
                  <a href={message.source} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    <span className="sr-only">View Source</span>
                  </a>
                </Button>
              )}
              <Button variant="ghost" size="icon" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
                <span className="sr-only">Copy message</span>
              </Button>
              <Button variant="ghost" size="icon" onClick={() => onCorrect(message.id)}>
                <ThumbsDown className="h-4 w-4" />
                <span className="sr-only">Correct this message</span>
              </Button>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
