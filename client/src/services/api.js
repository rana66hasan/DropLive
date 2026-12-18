
import axios from 'axios'

const api = axios.create({
    baseURL: 'https://droplive-p5e8.noconfig.online/api'
})

export const uploadItem = async (formData) => {
    const response = await api.post('/items', formData)

    return response.data
}

export const getItems = async () => {
    const response = await api.get('/items')

    return response.data
}

export const deleteItem = async (id) => {
    const response = await api.delete(`/items/${id}`)

    return response.data
}
export const updateItem = async (id, formData) => {
    const response = await api.put(`/items/${id}`, formData)

    return response.data
}
export const toggleLike = async (id, userId) => {
    const response = await api.post(`/items/${id}/like`, {
        userId
    })

    return response.data
}

export const getRandomQuote = async () => {
  const response = await axios.get(
    'https://dummyjson.com/quotes/random'
  )

  return response.data
}

export default api
