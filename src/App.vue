<template>
  <ion-app>
    <CryptoList />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp } from '@ionic/vue';
import CryptoList from './components/CryptoList.vue';
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, 
    Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  background: #f5f4f7;
}
</style>

