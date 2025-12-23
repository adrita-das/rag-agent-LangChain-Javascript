import dotenv from 'dotenv';
dotenv.config();

export const config = {

    huggingface :{
        apikey: process.env.HUGGINGFACE_API_KEY,
        models:{
            chat:"mistralai/Mistral-7B-Instruct-v0.3"

        }
    },

     qdrant: {
        url: process.env.QDRANT_URL,
        apikey: process.env.QDRANT_API_KEY,
        collectionName: process.env.COLLECTION_NAME || "first_rag_system"
    },

    embeddings: {
        model : 'Xenova/all-MiniLM-L6-v2'
    }

}