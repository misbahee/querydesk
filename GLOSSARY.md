# QueryDesk

Enterprise document-intelligence and retrieval-augmented chat platform where users organize sources into projects and ask grounded questions.

## Language

**User**:
An authenticated person with a QueryDesk account.
_Avoid_: Account, member, client

**Project**:
A private workspace owned by a single User in v1 that groups uploaded sources and Chat Sessions.
_Avoid_: Workspace, folder, knowledge base

**Chat Session**:
A conversation thread scoped to a single Project where the User asks questions over that Project's sources.
_Avoid_: Thread, conversation, chat room

**Source**:
A single uploaded file (PDF, DOCX, PPT) or submitted website URL belonging to a Project.
_Avoid_: Document, file, upload, link

**Ingestion Job**:
A single or bulk processing run that moves one or more Sources through the extraction, chunking, embedding, and indexing pipeline.
_Avoid_: Task, batch, upload job

**Chunk**:
A self-contained unit of extracted content from a Source (text, table, or image with an optional Vision LLM summary) stored with its embedding vector for retrieval.
_Avoid_: Segment, fragment, passage

**Preset**:
A Project-level configuration profile (`Fast`, `Recommended`, `High Accuracy`, or `Custom`) that bundles ingestion and retrieval parameters.
_Avoid_: Mode, profile, template
