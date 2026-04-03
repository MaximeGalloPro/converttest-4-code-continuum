# Alertes DRY pour les prochains agents Coder

> Généré le 2026-04-03T22:59:29.750Z par l'agent urbain
> Fichiers analysés: 25

Ces alertes seront injectées dans les prompts des prochains agents Coder pour les informer des duplications détectées.

# Rapport d'analyse DRY — Projet NestJS

---

## 🔴 Problème 1 — Type `AuthenticatedRequest` dupliqué

**Fichiers concernés :**
- `src/admin/blog/blog.controller.ts` — lignes 19–21
- `src/blog/blog.controller.ts` — lignes 16–18

**Code dupliqué :**
```typescript
// Dans les DEUX fichiers, définition identique :
type AuthenticatedRequest = Request & {
  user: { id: number; username: string; roles: string[] }
}
```

**Refactoring suggéré — créer `src/auth/auth.types.ts` :**
```typescript
// src/auth/auth.types.ts
import { Request } from 'express'

export type AuthenticatedUser = {
  id: number
  username: string
  roles: string[]
}

export type AuthenticatedRequest = Request & { user: AuthenticatedUser }
```

```typescript
// Dans chaque contrôleur, remplacer la définition locale par :
import { AuthenticatedRequest } from '../../auth/auth.types.js'
```

---

## 🔴 Problème 2 — `CreatePostDto` et `UpdatePostDto` sont identiques

**Fichier concerné :** `src/admin/blog/dto/post.dto.ts` — lignes 1–45

**Code dupliqué :** Les deux classes partagent exactement les mêmes 5 champs avec exactement les mêmes décorateurs.

```typescript
// CreatePostDto et UpdatePostDto sont des copies carbone :
@IsNotEmpty() @IsString() title!: string
@IsNotEmpty() @IsString() summary!: string
@IsNotEmpty() @IsString() @MinLength(10) content!: string
@IsNotEmpty() @IsDateString() publishedAt!: string
@IsOptional() @IsArray() @ArrayMaxSize(4) @IsString({ each: true }) tags?: string[]
```

**Refactoring suggéré :**
```typescript
// src/admin/blog/dto/post.dto.ts
export class PostDto {
  @IsNotEmpty()
  @IsString()
  title!: string

  @IsNotEmpty()
  @IsString()
  summary!: string

  @IsNotEmpty()
  @IsString()
  @MinLength(10)
  content!: string

  @IsNotEmpty()
  @IsDateString()
  publishedAt!: string

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4)
  @IsString({ each: true })
  tags?: string[]
}

// Aliases sémantiques pour la lisibilité des routes et la doc Swagger
export class CreatePostDto extends PostDto {}
export class UpdatePostDto extends PostDto {}

export class DeletePostDto {
  @IsOptional()
  @IsString()
  _token?: string
}
```

> **Note :** Si à terme `UpdatePostDto` doit rendre tous les champs optionnels (PATCH), NestJS fournit `PartialType(PostDto)` depuis `@nestjs/mapped-types`.

---

## 🔴 Problème 3 — Sérialisation du post répétée 4 fois dans le même contrôleur

**Fichier concerné :** `src/admin/blog/blog.controller.ts` — lignes 67–75, 84–93, 103–111, 124–132

**Code dupliqué :**
```typescript
// Répété dans newAction, showAction, editFormAction, editAction :
{
  id: post.id,
  title: post.title,
  slug: post.slug,
  summary: post.summary,
  content: post.content,
  publishedAt: post.publishedAt,
  tags: post.tags,
}
```

**Refactoring suggéré — créer `src/common/post.serializer.ts` :**
```typescript
// src/common/post.serializer.ts

type PostWithAuthor = {
  id: number
  title: string
  slug: string
  summary: string
  content: string
  publishedAt: Date
  tags: string[]
  author: { id: number; username: string }
}

export function serializePost(post: PostWithAuthor) {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    summary: post.summary,
    content: post.content,
    publishedAt: post.publishedAt,
    tags: post.tags,
  }
}

export function serializePostWithAuthor(post: PostWithAuthor) {
  return {
    ...serializePost(post),
    author: {
      id: post.author.id,
      username: post.author.username,
    },
  }
}
```

```typescript
// Dans blog.controller.ts (admin) — avant/après :

// ❌ Avant (dans newAction, editAction) :
return { id: post.id, title: post.title, slug: post.slug, /* ... */ }

// ✅ Après :
import { serializePost, serializePostWithAuthor } from '../../common/post.serializer.js'

async newAction(...)   { return serializePost(await this.blogService.create(...)) }
async showAction(...)  { return serializePostWithAuthor(await this.blogService.findOne(id)) }
async editFormAction(...) {
  return { post: serializePost(post), form: { fields: [...] } }
}
async editAction(...)  { return serializePost(await this.blogService.update(...)) }
```

---

## 🟠 Problème 4 — `ValidationPipe` configuré deux fois avec des options conflictuelles

**Fichiers concernés :**
- `src/main.ts` — lignes 8–13
- `src/app.module.ts` — lignes 13–23

**Code dupliqué :**
```typescript
// main.ts
new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })

// app.module.ts
new ValidationPipe({ whitelist: true, transform: true, exceptionFactory: (errors) => { ... } })
```

Les deux pipes tournent simultanément : `main.ts` utilise `useGlobalPipes()` (portée globale Nest), `app.module.ts` utilise `APP_PIPE` (portée DI). Cela provoque une double validation et des comportements imprévisibles (`forbidNonWhitelisted` présent dans l'un, absent dans l'autre).

**Refactoring suggéré — source unique de vérité dans `src/common/validation.pipe.ts` :**
```typescript
// src/common/validation.pipe.ts
import { ValidationPipe, BadRequestException } from '@nestjs/common'

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) => {
      const messages = errors.flatMap((err) =>
        Object.values(err.constraints ?? {})
      )
      return new BadRequestException({ errors: messages })
    },
  })
}
```

```typescript
// src/main.ts — remplacer l'inline par :
import { createValidationPipe } from './common/validation.pipe.js'
app.useGlobalPipes(createValidationPipe())

// src/app.module.ts — supprimer le provider APP_PIPE (redondant)
// ou le conserver UNIQUEMENT ici et supprimer l'appel dans main.ts
```

> **Règle :** choisir **un seul** endroit — `APP_PIPE` dans le module (intégration DI complète) **ou** `useGlobalPipes()` dans `main.ts` (hors contexte DI). Ne pas faire les deux.

---

## 🟠 Problème 5 — `AuthGuard` enregistré manuellement dans chaque module

**Fichiers concernés :**
- `src/admin/blog/blog.module.ts` — ligne 10 : `providers: [AdminBlogService, AuthGuard, RolesGuard]`
- `src/blog/blog.module.ts` — ligne 8 : `providers: [BlogService, AuthGuard]`

Chaque module qui a besoin des guards doit les déclarer lui-même dans ses `providers`. Ce pattern ne passera pas à l'échelle.

**Refactoring suggéré — créer `src/auth/auth.module.ts` :**
```typescript
// src/auth/auth.module.ts
import { Global, Module } from '@nestjs/common'
import { AuthGuard } from './auth.guard.js'
import { RolesGuard } from './roles.guard.js'

@Global() // ← rend les exports disponibles dans toute l'application
@Module({
  providers: [AuthGuard, RolesGuard],
  exports: [AuthGuard, RolesGuard],
})
export class AuthModule {}
```

```typescript
// src/app.module.ts — ajouter AuthModule aux imports :
imports: [AuthModule, HealthModule, SecurityModule, PrismaModule, AdminBlogModule, BlogModule]

// src/admin/blog/blog.module.ts — simplifier :
providers: [AdminBlogService] // AuthGuard et RolesGuard viennent de @Global() AuthModule

// src/blog/blog.module.ts — simplifier :
providers: [BlogService]
```

---

## 🟡 Problème 6 — `escapeXml` est une fonction utilitaire cachée dans un contrôleur

**Fichier concerné :** `src/blog/blog.controller.ts` — lignes 104–111

```typescript
// Actuellement déclarée en bas du contrôleur, inaccessible aux autres modules :
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    // ...
}
```

**Refactoring suggéré — déplacer dans `src/common/xml.utils.ts` :**
```typescript
// src/common/xml.utils.ts

/**
 * Escapes special XML characters to prevent injection.
 * Example: '<b>Hello & "World"</b>' → '&lt;b&gt;Hello &amp; &quot;World&quot;&lt;/b&gt;'
 */
export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
```

```typescript
// src/blog/blog.controller.ts
import { escapeXml } from '../common/xml.utils.js'
// Supprimer la fonction locale en bas du fichier
```

---

## 🟡 Problème 7 — Logique anti-spam dupliquée entre le service et le modèle

**Fichiers concernés :**
- `src/blog/blog.service.ts` — ligne 71 : `if (content.includes('@'))`
- `src/models/comment.ts` — ligne 20 : `return !this.content?.includes('@')`

La règle métier ("un commentaire est du spam s'il contient `@`") est encodée à deux endroits différents.

**Refactoring suggéré — extraire dans `src/common/spam.utils.ts` :**
```typescript
// src/common/spam.utils.ts

/**
 * Returns true if the content is considered spam.
 * Rule: content containing '@' is treated as spam (email/mention injection).
 */
export function isSpam(content: string): boolean {
  return content.includes('@')
}
```

```typescript
// src/blog/blog.service.ts
import { isSpam } from '../common/spam.utils.js'
// ...
if (isSpam(content)) {
  throw new BadRequestException('Comment detected as spam')
}

// src/models/comment.ts
import { isSpam } from '../common/spam.utils.js'
// ...
get isLegitComment(): boolean {
  return !isSpam(this.content ?? '')
}
```

---

## Tableau récapitulatif

| # | Sévérité | Problème | Fichiers impactés | Action |
|---|----------|----------|-------------------|--------|
| 1 | 🔴 Critique | `AuthenticatedRequest` dupliqué | 2 contrôleurs | Extraire dans `src/auth/auth.types.ts` |
| 2 | 🔴 Critique | `CreatePostDto` = `UpdatePostDto` | `dto/post.dto.ts` | Classe de base `PostDto` |
| 3 | 🔴 Critique | Sérialisation post répétée ×4 | `admin/blog.controller.ts` | `src/common/post.serializer.ts` |
| 4 | 🟠 Élevé | `ValidationPipe` configuré 2 fois | `main.ts`, `app.module.ts` | `src/common/validation.pipe.ts` |
| 5 | 🟠 Élevé | Guards re-déclarés dans chaque module | 2 modules | `src/auth/auth.module.ts` `@Global()` |
| 6 | 🟡 Moyen | `escapeXml` dans le contrôleur | `blog/blog.controller.ts` | `src/common/xml.utils.ts` |
| 7 | 🟡 Moyen | Règle anti-spam dupliquée | service + model | `src/common/spam.utils.ts` |