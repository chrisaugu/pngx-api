```sh
docker run -d \
  --name my-app \
  --memory="250m" \
  --memory-swap="250m" \
  --cpus="1.0" \
  your-image-name
```

```yml
services:
  my-app:
    image: your-image-name
    container_name: my-app
    restart: always
    # Core constraints: force memory limit, disable swap
    mem_limit: 250m
    memswap_limit: 250m
    # CPU constraint
    cpus: 1.0

services:
  my-app:
    image: your-image
    deploy:
      resources:
        limits:
          memory: 250M
          cpus: "1.0"
```

Verification
After startup, use the following command to confirm the limits have taken effect:
docker stats my-app
docker exec my-app cat /sys/fs/cgroup/memory.max

chrisaugu@LT2407VASCHRAUG:~/projects/personal/nuku/nuku-api$ sudo docker swarm init --advertise-addr 172.17.97.241
Swarm initialized: current node (760wvbjkas6etnhhnl8ficph9) is now a manager.

To add a worker to this swarm, run the following command:

    docker swarm join --token SWMTKN-1-03922vl204xlcze0ov8lr7pa6yqm8i2vs90ef1fbmjst101zcf-ad9fx7um45kz66fu2odz2jtp7 172.17.97.241:2377

To add a manager to this swarm, run 'docker swarm join-token manager' and follow the instructions.

sudo docker swarm leave --force
