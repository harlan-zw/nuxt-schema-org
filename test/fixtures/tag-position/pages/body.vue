<script lang="ts" setup>
import { defineWebPage, useSchemaOrg } from '#imports'

useSchemaOrg([
  defineWebPage({ name: 'Body' }),
], { tagPosition: 'bodyClose' })
</script>

<template>
  <div>Body</div>
</template>
