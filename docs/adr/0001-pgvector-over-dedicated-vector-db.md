# Use pgvector in PostgreSQL instead of a dedicated vector database

QueryDesk needs both dense vector similarity search and keyword (`tsvector`) full-text search per project/source. We chose PostgreSQL with `pgvector` (`vector(1536)`) alongside `tsvector` in the `chunks` table instead of a separate vector store like Pinecone or Qdrant so relational ownership, metadata filtering, and hybrid search (RRF) live in one transactional database with simpler local and production ops.
