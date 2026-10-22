import { D1ResearchStore, type D1Database } from './d1-research-store.adapter';
import { handleResearchRequest } from './research-api.service';

type Environment = { RESEARCH_DB: D1Database; RESEARCH_EXPORT_TOKEN?: string };

export default {
  fetch: (request: Request, environment: Environment): Promise<Response> =>
    handleResearchRequest(request, new D1ResearchStore(environment.RESEARCH_DB), environment.RESEARCH_EXPORT_TOKEN, () => new Date()),
};
