# Gate web search via project_settings.agent_type instead of a per-chat toggle

Web search fallback (Tavily) is controlled at the project level by `project_settings.agent_type` (`simple_rag` for docs-only vs `agentic_rag` for smart tool selection with web search) rather than a `web_search_enabled` column on `chat_sessions`. This keeps retrieval behavior consistent across a project's sessions and avoids duplicating configuration between project settings and individual chats.
