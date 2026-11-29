<!-- The assistant answers ONLY from these files. After editing, run: python -m scripts.ingest
     More AI projects are being built and will be added here when they are ready. -->

# AI projects by Manjeet Singh

## Overview

Manjeet Singh builds applications around language models, mainly retrieval-augmented generation (RAG). His AI work uses OpenAI APIs, embeddings and pgvector for semantic search, with backends in Node.js or Python (FastAPI) and Supabase for data. His AI projects so far are the AI Meet-Tracker and the AI chatbot inside the Travel Agent Platform. He is building more AI projects at the moment.

## AI Meet-Tracker

The AI Meet-Tracker uses semantic search over a knowledge base. Content is turned into embeddings and stored in Supabase with pgvector. A question retrieves the most relevant content, and OpenAI APIs generate an accurate, context-aware chatbot answer from it. The stack is Python, TypeScript, React, OpenAI, Supabase and pgvector.

## Travel Agent Platform: AI chatbot

The Travel Agent Platform is a React Native mobile app for trip planning. Its AI chatbot is powered by OpenAI APIs connected to a FastAPI backend, and gives context-aware answers about destinations and itineraries. The backend uses Supabase for authentication and the database, with pgvector for retrieval.

## How he builds RAG features

Manjeet's usual RAG approach is: split content into passages, create embeddings, store them with pgvector, find the passages closest in meaning to the question, and ask the language model to answer from those passages. At work he has integrated OpenAI APIs and RAG into a product to power context-aware features.

## This website's assistant

The chat assistant on this website is itself an AI project: a FastAPI backend with retrieval over a knowledge base about Manjeet stored in PostgreSQL with pgvector. It answers only from that knowledge base and says so when it does not know.
