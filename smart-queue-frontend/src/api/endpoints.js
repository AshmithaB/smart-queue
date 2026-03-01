import axios from './axiosConfig'

const API = {
  register: (data) => axios.post('/auth/register', data),
  login: (data) => axios.post('/auth/login', data),
  createToken: () => axios.post('/user/tokens'),
  getUserTokens: () => axios.get('/user/tokens'),
  cancelToken: (tokenId) => axios.put(`/user/tokens/${tokenId}/cancel`),
  getAllTokens: () => axios.get('/admin/tokens'),
  // normal users should hit user-side queue endpoint rather than admin
  // both user- and admin-specific queue routes
  getUserQueue: () => axios.get('/user/tokens/queue'),
  getAdminQueue: () => axios.get('/admin/tokens/queue'),
  serveNextToken: () => axios.post('/admin/tokens/serve-next'),
  completeToken: (tokenId) => axios.put(`/admin/tokens/${tokenId}/complete`),
  getQueueStatus: () => axios.get('/user/queue-status'),
}

export default API