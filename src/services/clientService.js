import api from './api';

const normalizeClientPayload = (clientData) => {
  const payload = {
    ...clientData,
    companyName: clientData.companyName ?? clientData.company,
    contactPerson: clientData.contactPerson ?? clientData.contact
  };
  delete payload.company;
  delete payload.contact;
  return payload;
};

export const clientService = {
  getClients: async () => {
    const response = await api.get('/clients');
    return response.data;
  },
  
  getClientById: async (id) => {
    const response = await api.get(`/clients/${id}`);
    return response.data;
  },
  
  createClient: async (clientData) => {
    const response = await api.post('/clients', normalizeClientPayload(clientData));
    return response.data;
  },
  
  updateClient: async (id, clientData) => {
    const response = await api.put(`/clients/${id}`, normalizeClientPayload(clientData));
    return response.data;
  },
  
  deleteClient: async (id) => {
    const response = await api.delete(`/clients/${id}`);
    return response.data;
  }
};
