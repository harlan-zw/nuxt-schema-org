<script lang="ts" setup>
import { defineWebPage, useSchemaOrg } from '#imports'

useSchemaOrg([
  defineWebPage({ name: 'Home' }),
])
</script>

<template>
  <div>Home</div>
</template>
