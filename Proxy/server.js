const express = require('express');
const axios = require('axios'); 
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.post('/proxy/GetCategory', async (req, res) => {
  console.log(req.body);
  console.log('Authorization:', req.headers.authorization);
  if ('maKhoa' in req.body){
    try {
      const response = await axios({
          method: 'get',
          url: 'http://14.241.38.140:11248/api/GetOutpatientClinic',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': req.headers.authorization || ''
          },
          data: req.body 
        });

      console.log('Backend status:', response.status);
      //console.log('Response data:', response.data);

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error('Lỗi gọi backend:', error.message);
      if (error.response) {
        res.status(error.response.status).send(error.response.data);
      } else {
        res.status(500).json({ error: 'Proxy error: ' + error.message });
      }
    }
  }else {
    try {
      const response = await axios({
        method: 'get',
        url: 'http://14.241.38.140:11248/api/GetCategory',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': req.headers.authorization || ''
        },
        data: req.body 
      });

      console.log('Backend status:', response.status);
      //console.log('Response data:', response.data);

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error('Lỗi gọi backend:', error.message);
      if (error.response) {
        res.status(error.response.status).send(error.response.data);
      } else {
        res.status(500).json({ error: 'Proxy error: ' + error.message });
      }
    }
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server đang chạy tại http://localhost:${PORT}`);
});
