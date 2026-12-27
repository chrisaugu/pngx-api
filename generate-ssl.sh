sudo apt update
# sudo apt install certbot python3-certbot-nginx -y
# sudo certbot --nginx -d nuku.com -d www.nuku.com

sudo apt install certbot -y
sudo certbot certonly --standalone -d nuku.com

sudo certbot renew --dry-run


sudo certbot certonly \
  --standalone \
  --preferred-profile shortlived \
  --ip-address 165.232.183.90

sudo certbot --nginx -d fantastixpng.xyz

sudo certbot certonly --standalone -d fantastixpng.xyz


http://fantastixpng.xyz/.well-known/acme-challenge/wfOnZqx5BBwPdi3mBnNb-3y8ZOT7zcqBi9pStN26dWE

Certificate is saved at: /etc/letsencrypt/live/nuku-api.fantastixpng.xyz/fullchain.pem
Key is saved at:         /etc/letsencrypt/live/nuku-api.fantastixpng.xyz/privkey.pem