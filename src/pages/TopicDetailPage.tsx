import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TopicDetailView } from '@/components/TopicDetailView';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TRANSLATIONS } from '@/i18n/translations';
import { useAppStore } from '@/store/useAppStore';

export function TopicDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const language = useAppStore((s) => s.settings.language);
  const topics = useAppStore((s) => s.topics);
  const t = TRANSLATIONS[language];

  const topic = useMemo(
    () => topics.find((tp) => tp.id === id) ?? null,
    [topics, id],
  );

  const trackTopics = useMemo(
    () =>
      topic
        ? topics
            .filter((tp) => tp.track === topic.track)
            .sort((a, b) => a.order - b.order)
        : [],
    [topics, topic],
  );

  const idxInTrack = topic
    ? trackTopics.findIndex((tp) => tp.id === topic.id)
    : -1;
  const prevTopic = idxInTrack > 0 ? trackTopics[idxInTrack - 1] : null;
  const nextTopic =
    idxInTrack >= 0 && idxInTrack < trackTopics.length - 1
      ? trackTopics[idxInTrack + 1]
      : null;

  if (!topic) {
    return (
      <Card>
        <CardContent className="space-y-4 p-6">
          <p className="text-base text-muted-foreground">{t.common.noData}</p>
          <Link
            to="/roadmap"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.topicDetail.backToRoadmap}
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/roadmap"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.topicDetail.backToRoadmap}
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!prevTopic}
            onClick={() => prevTopic && navigate(`/topic/${prevTopic.id}`)}
          >
            <ArrowLeft className="h-4 w-4" />
            {t.common.previous}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!nextTopic}
            onClick={() => nextTopic && navigate(`/topic/${nextTopic.id}`)}
          >
            {t.common.next}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <TopicDetailView topic={topic} />
    </div>
  );
}
