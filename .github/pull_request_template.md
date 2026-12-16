## Agent contribution checklist

### Before asking the agent
- [ ] Elena has confirmed the requirement
- [ ] External failure modes (provider, database) are listed
- [ ] A human has approved the design approach

### Before opening the pull request
- [ ] No new dependency without the team's agreement
- [ ] Everything the change adds is called by something
- [ ] Tests check behavior (what, not how)

### Before approving
- [ ] The reviewer can explain what each function is for
- [ ] Every condition the provider documents is handled
- [ ] Tests for money paths come from the requirement,
      not from the code
