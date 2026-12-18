module.exports = {
  apps: [{
    name: 'gora-web',
    cwd: '/var/lib/gora-web',
    script: '/var/lib/gora-web/nuxt/current/server/index.mjs',
    instances: 1,
    exec_mode: 'cluster',
    listen_timeout: 10000,
    kill_timeout: 10000,
    max_memory_restart: '384M',
    env: {
      NODE_ENV: 'production',
      NITRO_HOST: '127.0.0.1',
      NITRO_PORT: '3200',
    },
  }],
}
