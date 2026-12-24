# Reglas del proyecto Penaltazo

## Despliegue y flujo Git automático

Después de implementar y verificar cualquier cambio de código en `Legnatore/penaltazo`, realiza automáticamente lo siguiente **sin pedir confirmación previa al usuario**:

1. **Caché de frontend**: Si se ha modificado algún archivo bajo `public/` (`css/`, `js/`, `index.html`), incrementa las versiones `?v=` en `public/index.html` y `CACHE_NAME` en `public/sw.js`.
2. **Commit y push en rama de trabajo**: Haz commit con un mensaje descriptivo y `git push` a la rama de trabajo activa. Si hay un Pull Request abierto, actualiza su descripción; si no hay ninguno abierto, abre un PR hacia `main`. Nunca hagas push directo a `main` salvo que el usuario lo pida explícitamente.
3. **Redespliegue en Google Cloud Run**: Redespliega automáticamente el servicio `penaltazo` en producción usando:
   - Proyecto: `dev-vent-whh41` (Starter Tier gratuito, `--billing-project="dev-vent-whh41"`)
   - Región: `europe-west2`
   - Servicio: `penaltazo` (dominio personalizado `https://penaltazo.cloud.run` ya mapeado; **no** pasar `--domain` al redesplegar)
   - Comando:
     ```bash
     CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy penaltazo \
       --project="dev-vent-whh41" --billing-project="dev-vent-whh41" \
       --source . --no-build --base-image=nodejs22 --run-upload \
       --region=europe-west2 --allow-unauthenticated \
       --max=1 --no-cpu-boost \
       --labels=managed-by=antigravity --quiet
     ```
4. **Verificación post-despliegue**: Comprueba que la nueva revisión tiene `Ready: 'True'` con:
   ```bash
   gcloud run services describe penaltazo \
     --project="dev-vent-whh41" --billing-project="dev-vent-whh41" \
     --region="europe-west2" \
     --format="yaml(status.url,status.latestReadyRevisionName,status.conditions)" --quiet
   ```

## Excepciones de seguridad

Las operaciones destructivas o de alto impacto (`gcloud * delete`, cambios de IAM, facturación/billing o borrado de datos) **sí** requieren confirmación explícita del usuario en el chat antes de ejecutarse.
