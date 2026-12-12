import { useMemo, useState } from 'react';
import { LuInbox } from 'react-icons/lu';
import { Panel } from '../ui/Panel';
import { StatusBadge } from '../ui/StatusBadge';
import { useApp } from '../../state/AppState';
import { SEVERITIES, formatTime } from '../../utils/format';
import type { Severity } from '../../types';

export function ThreatActivityFeed() {
  const { events, settings, loaded } = useApp();
  const [filter, setFilter] = useState<Severity | 'all'>('all');
  const shown = useMemo(
    () => events.filter((e) => filter === 'all' || e.severity === filter).slice(0, settings.maxFeedItems),
    [events, filter, settings.maxFeedItems],
  );

  const filters = (
    <div className="seg" role="group" aria-label="Filter by severity">
      <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All</button>
      {SEVERITIES.map((s) => (
        <button key={s} className={`${filter === s ? 'on' : ''} f-${s}`} onClick={() => setFilter(s)} title={s} aria-label={`${s} only`}>
          {s[0].toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <Panel title="THREAT ACTIVITY FEED" subtitle="Live Telemetry Stream" className="p-feed" right={filters} bodyClassName="feed-body">
      {!loaded ? (
        <div className="feed-skel">{[0, 1, 2, 3].map((i) => <div className="skeleton" key={i} />)}</div>
      ) : shown.length === 0 ? (
        <div className="empty"><LuInbox /><p>No {filter} events yet.</p></div>
      ) : (
        <ul className="feed" aria-live="polite">
          {shown.map((e) => (
            <li key={e.id} className="feed-item">
              <StatusBadge severity={e.severity} />
              <span className="feed-main">
                <b>{e.title}</b>
                <small>{e.source}</small>
              </span>
              <time>{formatTime(e.time)}</time>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
