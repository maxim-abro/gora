module.exports = {
  apps: [
    {
      name: 'gora-api',
      cwd: '/srv/gora-api/current/apps/backend',
      script: 'dist/main.js',
      interpreter: '/opt/gora-node/bin/node',
      node_args: '--env-file=/etc/gora-api/api.env',
      instances: 1,
      exec_mode: 'fork',
      wait_ready: true,
      listen_timeout: 15000,
      kill_timeout: 8000,
      max_memory_restart: '450M',
      restart_delay: 2000,
      time: true,
      autorestart: true,
    },
  ],
};
