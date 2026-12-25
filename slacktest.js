fetch('https://slack.com/api/api.test').then(r => r.text()).then(t => console.log(process.version, t)).catch(console.error)
