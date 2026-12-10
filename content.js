const R = String.raw;
const TOPICS = {
  s1:{n:'Nuage, covariance, corrélation',c:1},
  s2:{n:'Moindres carrés et droite',c:1},
  s3:{n:'Qualité : résidus, SCT, R²',c:1},
  m1:{n:'Modèle multiple et hypothèses',c:2},
  m2:{n:'Interpréter les coefficients',c:2},
  m3:{n:'Tests de Fisher, Student, IC',c:2},
  m4:{n:'Tests emboîtés et prédiction',c:2,late:true},
  m5:{n:'Diagnostics des résidus',c:2,late:true},
  m6:{n:'Choix de modèle : R² ajusté, AIC, BIC',c:2,late:true},
  tp:{n:'TP et lecture de sorties R',c:3}
};

/* ---------- RÉCAP ---------- */
const RECAP = [
{id:'r1',t:'s1',title:'Nuage de points : à lire avant tout calcul',html:R`
<ul><li><b>x</b> = variable explicative, <b>y</b> = variable à expliquer, mesurées sur les mêmes unités statistiques.</li>
<li>On lit 4 choses : <b>sens</b> (croissant ou décroissant), <b>forme</b> (droite, courbe, groupes), <b>dispersion</b>, <b>points atypiques</b>.</li></ul>
<div class="note memo"><b>Mémo</b>« SFDA » : Sens, Forme, Dispersion, Atypiques.</div>
<div class="tbl"><table><tr><th>Variables</th><th>Outil</th></tr><tr><td>x et y quantitatives</td><td>corrélation, régression linéaire</td></tr><tr><td>x qualitative à k catégories</td><td>k − 1 indicatrices (0/1) et une catégorie de référence</td></tr><tr><td>y binaire</td><td>régression logistique</td></tr><tr><td>x et y qualitatives</td><td>test du χ² d'indépendance, V de Cramér, test exact de Fisher (2×2, petits effectifs)</td></tr></table></div>`},
{id:'r2',t:'s1',title:'Covariance et corrélation de Pearson',html:R`
\[\operatorname{Cov}(x,y)=\frac1N\sum(x_i-\bar x)(y_i-\bar y)=\frac1N\sum x_iy_i-\bar x\,\bar y\]
\[r=\frac{\operatorname{Cov}(x,y)}{\sqrt{V(x)\,V(y)}}\qquad -1\le r\le 1\]
<ul><li>La covariance dépend des unités, <b>r n'a pas d'unité</b>.</li><li>Signe de r = sens de la liaison linéaire. |r| proche de 1 = liaison linéaire forte.</li><li>Si x ou y est constante, r est <b>indéfini</b>.</li></ul>
<div class="note trap"><b>Pièges</b>r = 0 ne veut pas dire « aucune relation » (exemple : y = x² sur −2…2). Une corrélation ne prouve pas une causalité (variable commune, sens inverse, biais de sélection, coïncidence). r = 0,98 ne veut pas dire « 98 % de prédictions exactes ».</div>`},
{id:'r3',t:'s2',title:'La droite des moindres carrés (MCO)',html:R`
<p>Modèle théorique \(Y_i=a_0x_i+b_0+\varepsilon_i\) (inconnu). Droite ajustée \(\hat y_i=ax_i+b\) (calculée). Résidu \(e_i=y_i-\hat y_i\).</p>
<p>On choisit a et b qui <b>minimisent la somme des carrés des écarts verticaux</b> :</p>
\[a=\frac{\operatorname{Cov}(x,y)}{V(x)}=r\,\frac{\sigma_y}{\sigma_x}\qquad b=\bar y-a\bar x\]
<ul><li>La droite passe par le centre de gravité \(G=(\bar x,\bar y)\).</li><li>\(\sum e_i=0\), \(\sum x_ie_i=0\), moyenne des \(\hat y\) = \(\bar y\).</li><li>a et r ont le même signe.</li><li>La droite de y sur x diffère en général de celle de x sur y.</li></ul>
<div class="note memo"><b>Mémo</b>La pente divise par la variance de <b>x</b> (« ce qui explique est en bas »). La corrélation divise par les deux écarts types.</div>
<div class="note trap"><b>Pourquoi des carrés</b>Ils évitent que les écarts positifs et négatifs se compensent, et pénalisent les grands écarts. Conséquence : les MCO sont <b>sensibles aux valeurs atypiques</b>. La normalité n'est pas nécessaire pour calculer a et b.</div>`},
{id:'r4',t:'s2',title:'Interpréter a, b et prédire',html:R`
<div class="note exam"><b>Phrase type (pente)</b>« Dans le modèle ajusté, une hausse de x de 1 [unité] correspond à une variation moyenne prédite de y de a [unité]. »</div>
<ul><li><b>b</b> = valeur prédite quand x = 0. Si 0 est hors des données observées, interprétation prudente.</li>
<li>Prédiction : \(\hat y_*=ax_*+b\). <b>Interpolation</b> si \(x_*\) est dans l'intervalle observé, <b>extrapolation</b> sinon.</li>
<li>La droite estime une <b>moyenne</b> : une observation particulière peut s'en écarter.</li></ul>
<div class="note ok"><b>Exemple du cours</b>Publicité → chiffre d'affaires : \(\hat y=1{,}0286x+1{,}7333\), r ≈ 0,9786, R² ≈ 0,9576. Pour x = 4,5 : ŷ ≈ 6,36 milliers de DH.</div>`},
{id:'r5',t:'s3',title:'SCT = SCE + SCR et le R²',html:R`
\[\underbrace{\sum(y_i-\bar y)^2}_{SCT\ (totale)}=\underbrace{\sum(\hat y_i-\bar y)^2}_{SCE\ (expliquée)}+\underbrace{\sum(y_i-\hat y_i)^2}_{SCR\ (résiduelle)}\]
\[R^2=\frac{SCE}{SCT}=1-\frac{SCR}{SCT}\qquad 0\le R^2\le 1\]
<div class="note exam"><b>Phrase type</b>« Le modèle explique R² × 100 % de la variance observée de y. »</div>
<ul><li>R² = 1 : tous les résidus sont nuls. R² = 0 : le modèle prédit toujours \(\bar y\).</li><li><b>En régression simple seulement</b> : \(R^2=r^2\).</li></ul>
<div class="note trap"><b>Pièges</b>R² n'est ni un pourcentage de prédictions correctes, ni une preuve de causalité, ni une garantie pour de nouvelles données. La décomposition vaut pour les MCO <b>avec constante</b> sur les données d'estimation.</div>`},
{id:'r6',t:'s3',title:'Variance des erreurs, RMSE et diviseurs',html:R`
<div class="tbl"><table><tr><th>Quantité</th><th>Formule (simple)</th><th>Formule (multiple)</th></tr>
<tr><td>Variance descriptive V(e) = EQM</td><td>SCR / N</td><td>SCR / n</td></tr>
<tr><td>RMSE</td><td>√(SCR / N)</td><td>√(SCR / n)</td></tr>
<tr><td>Estimateur sans biais de σ²</td><td>SCR / (N − 2)</td><td>SCR / (n − p − 1)</td></tr></table></div>
<div class="note memo"><b>Mémo</b>On enlève un degré de liberté par coefficient estimé : 2 en simple (a, b), p + 1 en multiple.</div>
<p class="small muted">En R, <code>var(e)</code> divise par N − 1. <code>sigma(m)</code> donne s = √(SCR / (n − p − 1)).</p>`},
{id:'r7',t:'s3',title:'Résidus, valeurs atypiques et points influents',html:R`
<ul><li>\(e_i>0\) : point au-dessus de la droite (elle sous-estime). \(e_i\lt 0\) : elle surestime.</li>
<li><b>Atypique</b> : grand résidu (loin verticalement). <b>Levier</b> : valeur de x extrême. <b>Influent</b> : le retirer change sensiblement la droite.</li>
<li>Exemple : ajouter le point (10, 3) fait passer la pente de 1,03 à 0,09.</li></ul>
<div class="note trap"><b>Piège</b>Un point atypique ne se supprime pas automatiquement : vérifier la saisie, le contexte, la stabilité des résultats.</div>
<div class="note memo"><b>Erreur ≠ résidu</b>ε est théorique et non observée. e est calculé après ajustement. Même si les ε sont indépendantes, les résidus e ne le sont généralement pas.</div>`},
{id:'r8',t:'m1',title:'Le modèle de régression multiple',html:R`
\[y_i=\beta_0+\sum_{j=1}^{p}\beta_jx_{ij}+\varepsilon_i\qquad Y=X\beta+\varepsilon\]
<ul><li>n observations, p colonnes explicatives <b>hors constante</b>, donc <b>p + 1 coefficients</b>.</li>
<li>X : n lignes × (p + 1) colonnes, la 1ʳᵉ colonne ne contient que des 1.</li>
<li>« <b>Linéaire</b> » signifie linéaire en les coefficients β (x² ou log x sont donc permis). « Multiple » = plusieurs explicatives.</li>
<li>Qualitative à K modalités : <b>K − 1 indicatrices</b> avec constante.</li></ul>
<div class="note trap"><b>Rang plein</b>On suppose n &gt; p + 1 et rang(X) = p + 1. Si x₂ = 2x₁ exactement, on ne peut identifier que β₁ + 2β₂. Si x₂ ≈ 2x₁, les coefficients existent mais sont instables et peu précis (colinéarité).</div>`},
{id:'r9',t:'m1',title:'Hypothèses A1, A2, A3 et normalité',html:R`
<div class="tbl"><table><tr><th>Hypothèse</th><th>Formule</th><th>En mots</th></tr>
<tr><td>A1 erreurs centrées</td><td>E(εᵢ) = 0</td><td>la moyenne est bien spécifiée</td></tr>
<tr><td>A2 homoscédasticité</td><td>Var(εᵢ) = σ²</td><td>même dispersion partout</td></tr>
<tr><td>A3 non corrélation</td><td>Cov(εᵢ, εᵢ′) = 0</td><td>pas de liaison linéaire entre erreurs</td></tr>
<tr><td>Normalité (en plus)</td><td>ε ~ N(0, σ²Iₙ)</td><td>tests et IC exacts</td></tr></table></div>
<div class="note memo"><b>Qui sert à quoi</b>Calculer β̂ : rang plein seulement. Sans biais, variance et Gauss–Markov : A1, A2, A3 + rang plein. Lois de Student et Fisher exactes : ajouter la normalité.</div>
<div class="note trap"><b>Piège</b>Les hypothèses portent sur les <b>erreurs</b>, pas sur les variables explicatives. Σeᵢ = 0 ne prouve pas A1.</div>`},
{id:'r10',t:'m1',title:'Estimateur des MCO et ses propriétés',html:R`
\[X^TX\hat\beta=X^TY\qquad\hat\beta=(X^TX)^{-1}X^TY\]
\[E(\hat\beta)=\beta\qquad Var(\hat\beta)=\sigma^2(X^TX)^{-1}\]
<ul><li><b>Gauss–Markov</b> : variance minimale parmi les estimateurs <b>linéaires en Y et sans biais</b>.</li>
<li>\(X^T e=0\) : résidus orthogonaux aux colonnes de X.</li><li><code>lm()</code> utilise une décomposition <b>QR</b>, pas une inversion explicite.</li>
<li>\(s^2=\dfrac{SCR}{n-p-1}\) est sans biais ; le maximum de vraisemblance gaussien donne SCR/n.</li></ul>`},
{id:'r11',t:'m2',title:'Interpréter les coefficients (question reine du QCM)',html:R`
<p>Exemple API : \(\hat y=49{,}064+7{,}043\,\text{taille}+0{,}7932\,\text{charge}-13{,}055\,\text{cache}\) (latence en ms).</p>
<div class="note exam"><b>Quantitative</b>« Un Mo de plus est associé à environ 7,04 ms de plus, <u>à charge et cache fixés</u>. »</div>
<div class="note exam"><b>Indicatrice</b>« Cache actif : environ 13,05 ms de moins qu'inactif, <u>à taille et charge fixées</u>. »</div>
<div class="note exam"><b>Constante</b>Réponse prédite quand toutes les x valent 0 (ici hors du domaine observé, lecture limitée).</div>
<div class="note memo"><b>Checklist en 4 points</b>1. signe 2. valeur avec unités 3. « en moyenne / associé à » 4. « toutes choses égales par ailleurs ».</div>
<div class="note trap"><b>Pièges</b>Ne pas dire « cause ». Un grand coefficient n'est pas forcément plus important : il dépend de l'unité.</div>`},
{id:'r12',t:'m3',title:'Test global de Fisher et table ANOVA',html:R`
\[H_0:\beta_1=\dots=\beta_p=0\quad\text{contre}\quad H_1:\exists j,\ \beta_j\ne0\]
\[F=\frac{SCE/p}{SCR/(n-p-1)}\sim\mathcal F(p,\,n-p-1)\text{ sous }H_0\]
<div class="tbl"><table><tr><th>Source</th><th>SC</th><th>ddl</th><th>Carré moyen</th></tr><tr><td>Régression</td><td>SCE</td><td>p</td><td>SCE/p</td></tr><tr><td>Résiduelle</td><td>SCR</td><td>n − p − 1</td><td>SCR/(n − p − 1)</td></tr><tr><td>Totale</td><td>SCT</td><td>n − 1</td><td>SCT/(n − 1)</td></tr></table></div>
<p>Rejet si F &gt; fractile f₁₋α, ou si <b>p-valeur &lt; α</b>.</p>
<div class="note trap"><b>Piège</b>Rejeter H₀ = <b>au moins une</b> variable contribue. Pas que toutes sont utiles.</div>`},
{id:'r13',t:'m3',title:'Test de Student et intervalle de confiance',html:R`
\[T=\frac{\hat\beta_j-b}{SE(\hat\beta_j)}\sim\mathcal T(n-p-1)\qquad SE(\hat\beta_j)=s\sqrt{c_{jj}}\]
\[IC_{1-\alpha}:\ \hat\beta_j\pm t_{1-\alpha/2}(n-p-1)\,SE(\hat\beta_j)\]
<ul><li>Bilatéral : rejet si |T| &gt; t₁₋α/₂, ou p-valeur &lt; α.</li><li><b>0 hors de l'IC ⇔ rejet de H₀ : βⱼ = 0</b> (même niveau).</li><li>Pour une seule restriction : <b>F = T²</b>.</li></ul>
<div class="note trap"><b>Les 4 faux classiques</b>La p-valeur n'est pas P(H₀ vraie). Ne pas rejeter H₀ ne prouve pas β = 0. Significatif ≠ important en pratique. Significatif ≠ causal.</div>
<div class="note memo"><b>IC à 95 %</b>En répétant le protocole, environ 95 % des intervalles construits contiendraient le vrai coefficient.</div>`},
{id:'r14',t:'m4',title:'Tester un groupe de coefficients (modèles emboîtés)',html:R`
\[F=\frac{(SCR_0-SCR_1)/q}{SCR_1/(n-p-1)}\sim\mathcal F(q,\,n-p-1)\]
<ul><li>0 = modèle réduit, 1 = modèle complet, <b>q = nombre de coefficients testés</b>, p = celui du modèle complet.</li><li>Mêmes observations, même réponse.</li><li>Exemple : (600 − 300)/2 ÷ 300/20 = 10 &gt; 3,493 → rejet.</li><li>Un facteur à plusieurs modalités se teste globalement. En R : <code>anova(m_reduit, m)</code>.</li></ul>
<div class="note memo"><b>Mémo</b>En haut : ce qu'on gagne par coefficient ajouté. En bas : le bruit du modèle complet.</div>`},
{id:'r15',t:'m4',title:'Prédiction : intervalle de confiance ou de prédiction ?',html:R`
\[h_0=x_0^T(X^TX)^{-1}x_0\]
\[\text{IC de la moyenne}:\ \hat y_0\pm t\,s\sqrt{h_0}\qquad\text{Intervalle de prédiction}:\ \hat y_0\pm t\,s\sqrt{1+h_0}\]
<ul><li>Même prédiction ponctuelle, incertitudes différentes : l'intervalle de prédiction est <b>toujours plus large</b>.</li><li>API (4 Mo, 30 requêtes, cache) : ŷ ≈ 87,98 ms ; IC [85,55 ; 90,41] ; prédiction [79,57 ; 96,39].</li></ul>
<div class="note memo"><b>Mémo</b>Le « 1 + » est le bruit propre du nouvel individu.</div>
<div class="note trap"><b>Piège</b>Prédire très loin des valeurs observées = extrapolation. Une modalité jamais vue n'a pas de coefficient.</div>`},
{id:'r16',t:'m5',title:'Diagnostics et corrections',html:R`
<div class="tbl"><table><tr><th>Graphique / constat</th><th>Ce que ça suggère</th><th>Piste</th></tr>
<tr><td>Courbe dans résidus / ajustés</td><td>moyenne mal spécifiée</td><td>transformation, polynôme, interaction</td></tr>
<tr><td>Éventail</td><td>hétéroscédasticité</td><td>covariance robuste, MC pondérés</td></tr>
<tr><td>Tendance selon l'ordre</td><td>dépendance</td><td>modèle adapté à la dépendance</td></tr>
<tr><td>Queues écartées sur le QQ-plot</td><td>écart à la normalité</td><td>examiner moyenne et variance aussi</td></tr>
<tr><td>Colinéarité forte</td><td>coefficients instables</td><td>repenser les variables redondantes</td></tr>
<tr><td>Point influent</td><td>résultat fragile</td><td>vérifier, comparer avec et sans</td></tr></table></div>
<div class="note trap"><b>Piège</b>Un graphique sans anomalie ne <b>démontre</b> pas les hypothèses. Une p-valeur de normalité sur les résidus ne prouve pas la normalité des erreurs. Après correction : réajuster et refaire les diagnostics.</div>`},
{id:'r17',t:'m6',title:'R² ajusté, AIC, BIC et sélection pas à pas',html:R`
\[R^2_{aj}=1-\frac{SCR/(n-p-1)}{SCT/(n-1)}\]
\[AIC=-2\ln\hat L+2k\qquad BIC=-2\ln\hat L+k\ln n\qquad k=p+2\]
\[AIC^*=n\ln\frac{SCR}{n}+2k\qquad BIC^*=n\ln\frac{SCR}{n}+k\ln n\]
<ul><li>R² ne diminue <b>jamais</b> quand on ajoute une variable. R² ajusté peut diminuer : on le veut <b>grand</b>.</li>
<li>AIC et BIC : on les veut <b>petits</b>. On ne compare jamais un AIC à un BIC.</li>
<li>BIC pénalise plus (dès que ln n &gt; 2, soit n ≥ 8) → modèles plus simples. AIC souvent pour prédire.</li>
<li><b>Forward</b> : part de la constante et ajoute. <b>Backward</b> : part du complet et retire. On s'arrête quand le critère ne s'améliore plus.</li>
<li>2ᵖ sous-ensembles possibles.</li></ul>
<div class="note trap"><b>Piège</b>Le pas à pas est une heuristique : il ne garantit pas le meilleur modèle, et les p-valeurs après sélection ne sont pas confirmatoires.</div>`},
{id:'r18',t:'tp',title:'Ton TP immobilier : les résultats à savoir lire',html:R`
<p>414 biens, 7 variables, y = prix. Apprentissage 331, test 83 (<code>set.seed(123)</code>).</p>
<div class="tbl"><table><tr><th>Résultat</th><th>Valeur</th><th>Lecture</th></tr>
<tr><td>cor(distance, prix)</td><td>−0,661</td><td>liaison linéaire négative</td></tr>
<tr><td>R² prix ~ distance</td><td>0,437</td><td>43,7 % de variance expliquée</td></tr>
<tr><td>R² prix ~ log(distance)</td><td>0,512</td><td>le log décrit mieux la relation</td></tr>
<tr><td>R² / R² ajusté (6 variables)</td><td>0,541 / 0,533</td><td></td></tr>
<tr><td>F global</td><td>63,73 ; p &lt; 2,2e-16</td><td>modèle globalement significatif</td></tr>
<tr><td>longitude</td><td>p = 0,937 ; IC contient 0</td><td>pas de contribution significative</td></tr>
<tr><td>max distance de Cook</td><td>0,227 (&lt; 0,5)</td><td>pas de point fortement influent</td></tr>
<tr><td>RMSE test / référence</td><td>7,18 / 13,88</td><td>erreur environ divisée par 2</td></tr>
<tr><td>R² test</td><td>0,732</td><td>par rapport à la moyenne d'apprentissage</td></tr></table></div>`},
{id:'r19',t:'tp',title:'Les commandes R à reconnaître',html:R`
<div class="tbl"><table><tr><th>Commande</th><th>Donne</th></tr>
<tr><td><code>lm(y ~ x1 + x2, data = ap)</code></td><td>ajuste le modèle</td></tr><tr><td><code>coef(m)</code></td><td>coefficients (constante d'abord)</td></tr>
<tr><td><code>summary(m)</code></td><td>erreurs types, t, p-valeurs, s, R², F</td></tr><tr><td><code>sigma(m)</code></td><td>s (residual standard error)</td></tr>
<tr><td><code>confint(m, level = 0.95)</code></td><td>IC des coefficients</td></tr><tr><td><code>anova(m0, m)</code></td><td>test F de modèles emboîtés</td></tr>
<tr><td><code>predict(m, newdata, interval = "confidence" / "prediction")</code></td><td>prédiction et intervalles</td></tr>
<tr><td><code>fitted(m)</code>, <code>residuals(m)</code></td><td>ŷ, e</td></tr><tr><td><code>plot(m, which = 1 / 2 / 5)</code></td><td>résidus-ajustés / QQ-plot / résidus-leviers</td></tr>
<tr><td><code>rstandard</code>, <code>hatvalues</code>, <code>cooks.distance</code></td><td>résidus standardisés, leviers (seuil du TP 2p/n), influence</td></tr>
<tr><td><code>step(m, direction = "backward")</code></td><td>sélection AIC ; avec <code>k = log(n)</code> : BIC</td></tr></table></div>
<p class="small muted">Dans le TP, <code>p &lt;- length(coef(m))</code> compte aussi la constante : ne pas confondre avec le p du cours.</p>`}
];

/* ---------- FORMULAIRE ---------- */
const FORMULAS = [
['s1','Covariance',R`\[\frac1N\sum x_iy_i-\bar x\bar y\]`],
['s1','Variance de x',R`\[V(x)=\frac1N\sum x_i^2-\bar x^2\]`],
['s1','Corrélation de Pearson',R`\[r=\frac{\operatorname{Cov}(x,y)}{\sqrt{V(x)V(y)}}\]`],
['s2','Pente',R`\[a=\frac{\operatorname{Cov}(x,y)}{V(x)}=r\frac{\sigma_y}{\sigma_x}\]`],
['s2','Ordonnée à l\'origine',R`\[b=\bar y-a\bar x\]`],
['s2','Résidu',R`\[e_i=y_i-\hat y_i\]`],
['s3','Décomposition',R`\[SCT=SCE+SCR\]`],
['s3','Coefficient de détermination',R`\[R^2=1-\frac{SCR}{SCT}\]`],
['s3','σ² estimée (simple)',R`\[\hat\sigma^2=\frac{SCR}{N-2}\]`],
['s3','RMSE',R`\[\sqrt{\frac{SCR}{n}}\]`],
['m1','Estimateur MCO',R`\[\hat\beta=(X^TX)^{-1}X^TY\]`],
['m1','Variance de l\'estimateur',R`\[Var(\hat\beta)=\sigma^2(X^TX)^{-1}\]`],
['m1','σ² estimée (multiple)',R`\[s^2=\frac{SCR}{n-p-1}\]`],
['m3','F global',R`\[F=\frac{SCE/p}{SCR/(n-p-1)}\]`],
['m3','F à partir de R²',R`\[F=\frac{R^2/p}{(1-R^2)/(n-p-1)}\]`],
['m3','Statistique de Student',R`\[T=\frac{\hat\beta_j-b}{SE(\hat\beta_j)}\]`],
['m3','Intervalle de confiance',R`\[\hat\beta_j\pm t_{1-\alpha/2}\,SE(\hat\beta_j)\]`],
['m4','F partiel',R`\[F=\frac{(SCR_0-SCR_1)/q}{SCR_1/(n-p-1)}\]`],
['m4','IC de la moyenne',R`\[\hat y_0\pm t\,s\sqrt{h_0}\]`],
['m4','Intervalle de prédiction',R`\[\hat y_0\pm t\,s\sqrt{1+h_0}\]`],
['m6','R² ajusté',R`\[1-\frac{SCR/(n-p-1)}{SCT/(n-1)}\]`],
['m6','AIC (à une constante près)',R`\[n\ln\frac{SCR}{n}+2(p+2)\]`],
['m6','BIC (à une constante près)',R`\[n\ln\frac{SCR}{n}+(p+2)\ln n\]`]
];

/* ---------- FLASHCARDS : [thème, recto, verso] ---------- */
const CARDS = [
['s1','Que mesure le signe de r ?','Le sens de la liaison <b>linéaire</b>.'],
['s1','r = 0 : que peut-on conclure ?','Pas de liaison <b>linéaire</b>. Une relation non linéaire reste possible (y = x²).'],
['s1','Que devient Cov si x est multipliée par 1000 ? Et r ?','Cov × 1000. r ne change pas.'],
['s1','Quand r est-il indéfini ?','Quand x ou y est constante (variance nulle).'],
['s2','Que minimisent les MCO ?','La somme des carrés des écarts <b>verticaux</b>.'],
['s2','Formule de la pente ?',R`\(a=\operatorname{Cov}(x,y)/V(x)\)`],
['s2','Par quel point passe toujours la droite ?',R`Le centre de gravité \((\bar x,\bar y)\).`],
['s2','Interpolation ou extrapolation ?','Dans l\'intervalle observé : interpolation. En dehors : extrapolation.'],
['s2','Deux sommes nulles après ajustement ?',R`\(\sum e_i=0\) et \(\sum x_ie_i=0\)`],
['s3','Que veut dire R² = 0,81 ?','81 % de la variance observée de y est expliquée par l\'ajustement.'],
['s3','Quand a-t-on R² = r² ?','Régression <b>simple</b>, MCO avec constante, sur les données d\'estimation.'],
['s3','Diviseur de σ² en régression simple ?','N − 2'],
['s3','Différence entre ε et e ?','ε : erreur théorique non observée. e : résidu calculé.'],
['s3','Forme en éventail des résidus ?','Variance non constante (hétéroscédasticité).'],
['s3','Qu\'est-ce qu\'un point influent ?','Un point dont le retrait modifie sensiblement la droite.'],
['m1','Que veut dire « linéaire » ?','Linéaire en les <b>coefficients</b> β.'],
['m1','Dimensions de X ?','n lignes × (p + 1) colonnes.'],
['m1','K modalités : combien d\'indicatrices ?','K − 1 (avec constante).'],
['m1','A1, A2, A3 ?','Erreurs centrées, variance commune, non corrélées.'],
['m1','La normalité sert à quoi ?','Aux lois exactes des tests et IC. Pas au calcul des MCO.'],
['m1','Théorème de Gauss–Markov ?','MCO : variance minimale parmi les estimateurs linéaires et sans biais.'],
['m1','Rang plein ?','Aucune colonne de X n\'est combinaison exacte des autres.'],
['m1','Formule matricielle de β̂ ?',R`\(\hat\beta=(X^TX)^{-1}X^TY\)`],
['m2','Quels mots obligatoires pour interpréter βⱼ ?','« En moyenne », les unités, et « les autres variables étant fixées ».'],
['m2','Sens de la constante β₀ ?','Réponse moyenne prédite quand toutes les x valent 0.'],
['m2','Coefficient d\'une indicatrice ?','Écart moyen prédit entre la modalité 1 et la référence 0, le reste fixé.'],
['m2','Coefficient significatif = causal ?','Non. Une variable omise peut expliquer l\'association.'],
['m3','H₀ du test global ?',R`\(\beta_1=\dots=\beta_p=0\) (la constante n'est pas testée).`],
['m3','ddl du F global ?','(p, n − p − 1)'],
['m3','ddl d\'un test de Student en multiple ?','n − p − 1'],
['m3','La p-valeur, c\'est quoi ?','La probabilité, <b>si H₀ est vraie</b>, d\'obtenir une statistique au moins aussi extrême.'],
['m3','IC à 95 % contient 0 ?','On ne rejette pas H₀ : β = 0 au seuil 5 %.'],
['m3','Lien F et T pour une restriction ?','F = T²'],
['m3','Que dit « Std. Error » ?','L\'incertitude de l\'estimation du coefficient.'],
['m4','Que vaut q dans le F partiel ?','Le nombre de coefficients testés.'],
['m4','Lequel est le plus large : IC ou intervalle de prédiction ?','L\'intervalle de prédiction (terme 1 + h₀).'],
['m5','Que lit-on sur un QQ-plot ?','Si les résidus sont compatibles avec une loi normale.'],
['m5','Courbe dans les résidus ?','La moyenne est à compléter : transformation, polynôme, interaction.'],
['m6','R² quand on ajoute une variable ?','Augmente ou reste égal, jamais ne diminue.'],
['m6','AIC : grand ou petit ?','Le plus petit.'],
['m6','Pénalité AIC et BIC ?','2k et k ln(n).'],
['m6','Forward vs backward ?','Ajouter depuis la constante / retirer depuis le modèle complet.'],
['tp','Sortie « Residual standard error » ?','s = √(SCR / (n − p − 1))'],
['tp','Pourquoi un échantillon test ?','Évaluer la prédiction sur des observations jamais vues.'],
['tp','step(..., k = log(n)) ?','Sélection avec le critère BIC.']
];

/* ---------- QCM : [thème, question, bonne réponse, 3 distracteurs, explication] ---------- */
const BANK = [
['s1','Un coefficient de corrélation r = −0,92 indique :','une forte liaison linéaire négative',['une faible liaison négative','que 92 % des points sont sous la droite','que x cause la baisse de y'],'Le signe donne le sens, |r| proche de 1 la force linéaire. Aucune causalité.'],
['s1','On observe r = 0 entre x et y. On peut affirmer :','il n\'y a pas de liaison linéaire, une autre relation reste possible',['x et y sont indépendantes','y ne dépend pas de x','la variance de y est nulle'],'Contre-exemple du cours : y = x² sur −2…2 donne r = 0 avec une dépendance parfaite.'],
['s1','On convertit x de milliers de DH en DH. Que se passe-t-il ?','Cov(x,y) est multipliée par 1000, r est inchangé',['r est multiplié par 1000','Cov et r sont inchangés','r est divisé par 1000'],'r est sans unité grâce à la normalisation.'],
['s1','Les ventes de glaces et la fréquentation des plages sont corrélées. La meilleure explication :','une variable commune, la température',['les glaces attirent sur les plages','la corrélation est forcément fausse','le R² est trop petit'],'Une variable non prise en compte peut créer la corrélation.'],
['s1','Association entre type de formation (A/B) et réussite (oui/non) : quel outil ?','test du χ² d\'indépendance',['corrélation de Pearson','régression linéaire simple','R² ajusté'],'Deux variables qualitatives : χ², V de Cramér, test exact de Fisher si effectifs faibles.'],
['s1','Une variable explicative a 4 catégories (modèle avec constante). On crée :','3 indicatrices',['4 indicatrices','une colonne codée 1,2,3,4','1 indicatrice'],'K − 1 indicatrices, la 4ᵉ catégorie sert de référence.'],
['s1','La réponse y est binaire (oui/non). Le modèle adapté est :','la régression logistique',['la régression linéaire multiple','le test de Fisher global','la droite des MCO de x sur y'],'La régression linéaire du cours suppose y quantitative.'],
['s2','La méthode des MCO minimise :','la somme des carrés des écarts verticaux',['la somme des résidus','la somme des distances perpendiculaires','la somme des écarts absolus'],'On minimise Σ(yᵢ − u xᵢ − v)².'],
['s2','Si r = −0,9, la pente a de y sur x :','est forcément négative',['peut être positive','vaut −0,9','vaut 0,81'],'a = r σy/σx : même signe que r.'],
['s2','Tous les xᵢ sont identiques. Alors :','on ne peut pas estimer une pente unique',['la pente vaut 0','la pente vaut 1','R² vaut 1'],'V(x) = 0 : division impossible.'],
['s2','Dans ŷ = 1,03x + 1,73 (publicité et CA en milliers de DH), la pente signifie :','1 millier de DH de publicité en plus correspond à environ 1,03 millier de DH de CA prédit en plus',['la publicité cause 1,03 % de ventes','le CA vaut 1,03 quand la publicité est nulle','103 % de la variance est expliquée'],'Pente = variation de ŷ pour +1 unité de x.'],
['s2','L\'ordonnée à l\'origine b = 1,73 alors que x observé va de 1 à 6. On dit que :','son interprétation demande de la prudence car x = 0 est hors du domaine observé',['elle est fausse','elle prouve que le CA sans publicité est 1,73','elle doit toujours être supprimée'],'x = 0 relève de l\'extrapolation.'],
['s2','x observé entre 1 et 6. Prédire pour x = 15 est :','une extrapolation, peu fiable',['une interpolation','fiable si R² est élevé','impossible mathématiquement'],'Un fort R² n\'autorise pas une extrapolation éloignée.'],
['s2','Un résidu eᵢ négatif signifie :','la droite surestime yᵢ',['la droite sous-estime yᵢ','le point est sur la droite','le point est influent'],'eᵢ = yᵢ − ŷᵢ < 0 donc ŷᵢ > yᵢ.'],
['s2','Quelle propriété est toujours vraie pour les MCO avec constante ?','la droite passe par (x̄, ȳ)',['la droite passe par l\'origine','tous les résidus sont positifs','a = r'],'b = ȳ − a x̄.'],
['s2','La droite de x sur y est :','en général différente de celle de y sur x',['toujours identique','toujours perpendiculaire','sans signification'],'La régression n\'est pas symétrique, la corrélation oui.'],
['s2','Pour calculer la droite des MCO, il faut :','V(x) > 0',['des erreurs normales','des erreurs de même variance','r > 0'],'La normalité sert aux tests et IC, pas au calcul.'],
['s3','R² = 0,81 signifie :','le modèle explique 81 % de la variance observée de y',['81 % des prédictions sont exactes','x cause 81 % de y','r vaut 0,81'],'En simple r = ±0,9. R² n\'est pas un taux de réussite.'],
['s3','La somme des résidus d\'un modèle est nulle. Le modèle est-il validé ?','Non, c\'est une propriété automatique des MCO avec constante',['Oui, A1 est démontrée','Oui, si n > 30','Non, car elle devrait valoir 1'],'Les équations normales imposent Σeᵢ = 0 quel que soit le modèle.'],
['s3','R² = 0 pour une régression avec constante veut dire :','la droite ajustée prédit uniquement ȳ',['les résidus sont tous nuls','la corrélation vaut 1','SCR = 0'],'SCE = 0, donc SCR = SCT.'],
['s3','R² = 1 veut dire :','tous les résidus sont nuls',['la relation est causale','les prédictions futures seront parfaites','SCE = 0'],'SCR = 0 sur les données d\'estimation.'],
['s3','L\'estimateur sans biais de σ² en régression simple est :','SCR/(N − 2)',['SCR/N','SCT/(N − 1)','SCE/(N − 2)'],'Deux coefficients estimés : a et b.'],
['s3','On ajoute le point (10 ; 3) à un nuage croissant (x de 1 à 6) : la pente chute de 1,03 à 0,09. Ce point est :','influent (levier fort et contraire à la tendance)',['sans effet','la preuve que R² augmente','un point à supprimer sans vérifier'],'x éloigné + contradiction de la tendance. Toute suppression doit être justifiée.'],
['s3','En régression simple, V(y) se décompose en :','V(ŷ) + V(e)',['V(x) + V(e)','V(ŷ) − V(e)','V(a) + V(b)'],'SCT = SCE + SCR divisé par N.'],
['m1','Dans une régression « linéaire », la linéarité porte sur :','les coefficients β',['les variables x uniquement','la variable y seulement','les résidus'],'y = β0 + β1 log(x) + ε est une régression linéaire.'],
['m1','Avec p variables explicatives et une constante, le nombre de coefficients est :','p + 1',['p','n − p − 1','p + 2'],'p + 2 est le nombre k de paramètres pour AIC/BIC (σ² en plus).'],
['m1','n = 24 et 3 variables explicatives. La matrice X est de taille :','24 × 4',['24 × 3','4 × 24','3 × 24'],'La première colonne de 1 représente la constante.'],
['m1','Si x₂ = 2x₁ exactement :','β₁ et β₂ ne sont pas identifiables séparément',['R² devient nul','le modèle reste de rang plein','seuls les résidus changent'],'Colinéarité parfaite : seul β₁ + 2β₂ est identifié.'],
['m1','Si x₂ ≈ 2x₁ (colinéarité forte mais pas exacte) :','les coefficients peuvent être instables et peu précis',['le calcul est impossible','R² diminue forcément','l\'estimateur devient biaisé'],'Le rang peut être plein, mais les erreurs types sont grandes.'],
['m1','L\'homoscédasticité signifie :','Var(εᵢ) = σ² pour tout i',['E(εᵢ) = 0','Cov(εᵢ, εⱼ) = 0','εᵢ suit une loi normale'],'Même variance pour toutes les configurations.'],
['m1','Des appels successifs subissent le même incident réseau. Quelle hypothèse est menacée ?','la non-corrélation des erreurs (A3)',['le rang plein','la quantitativité de y','l\'additivité des SC'],'Les erreurs voisines deviennent liées.'],
['m1','Gauss–Markov affirme que les MCO ont une variance minimale parmi :','les estimateurs linéaires en Y et sans biais',['tous les estimateurs possibles','les estimateurs biaisés','les estimateurs bayésiens'],'Sous A1, A2, A3 et rang plein, sans normalité.'],
['m1','Quelle hypothèse n\'est PAS nécessaire pour que E(β̂) = β et Gauss–Markov ?','la normalité des erreurs',['erreurs centrées','variance commune','non-corrélation'],'La normalité sert à l\'inférence exacte.'],
['m1','Les équations normales s\'écrivent :','XᵀX β̂ = XᵀY',['X β̂ = Y','XXᵀ β̂ = Y','XᵀY β̂ = XᵀX'],'Équivalent à Xᵀ(Y − Xβ̂) = 0.'],
['m1','Pour calculer β̂, lm() utilise :','une décomposition QR',['une inversion explicite de XᵀX','une descente de gradient','le test de Fisher'],'Plus stable numériquement.'],
['m1','Les hypothèses du modèle imposent-elles que les x soient indépendantes entre elles ?','Non, elles concernent les erreurs (il faut seulement le rang plein)',['Oui, toujours','Oui, sinon les MCO sont biaisés','Seulement si y est binaire'],'La corrélation entre x affecte la précision, pas la validité de A1–A3.'],
['m2','ŷ = 49,06 + 7,04 taille + 0,79 charge − 13,06 cache (ms). Que dit 7,04 ?','1 Mo de plus est associé à environ 7,04 ms de plus, à charge et cache fixés',['la taille explique 7,04 % de la latence','1 Mo de plus donne 7,04 ms de plus quelles que soient les autres variables et leur évolution','la latence vaut 7,04 ms pour 1 Mo'],'La condition « à valeurs fixées » fait partie de l\'interprétation.'],
['m2','Dans le même modèle, le coefficient −13,06 du cache signifie :','cache actif : environ 13 ms de moins qu\'inactif, à taille et charge fixées',['la latence baisse de 13 % avec le cache','le cache n\'est pas significatif car négatif','la latence avec cache vaut 13 ms'],'Indicatrice : écart par rapport à la référence (0).'],
['m2','La constante 49,06 correspond à :','taille 0, charge 0 et cache inactif',['la latence moyenne observée','la latence avec cache actif','l\'écart type des erreurs'],'Configuration hors du domaine observé : lecture pratique limitée.'],
['m2','TP : coefficient de distance = −0,004427. La bonne interprétation :','toutes choses égales par ailleurs, +1 unité de distance est associée en moyenne à −0,0044 sur le prix',['la distance est négligeable car le coefficient est petit','le prix baisse de 0,44 % par unité','la distance cause à elle seule la baisse du prix'],'La petitesse dépend de l\'unité de mesure.'],
['m2','Les serveurs avec cache sont aussi les plus puissants et la puissance est omise. Alors :','le coefficient du cache peut absorber une partie de l\'effet de la puissance',['le coefficient du cache reste forcément causal','R² devient nul','seule la constante change'],'Variable omise : association ≠ effet causal.'],
['m2','Une variable a un coefficient significatif mais très petit en unité pratique. On conclut :','significative statistiquement, mais son importance pratique reste à juger',['elle est très importante','elle est causale','elle doit être supprimée'],'Significativité, importance et causalité sont trois choses différentes.'],
['m2','Modèle : ŷ = 20 + 5x₁ − 2x₂. x₁ augmente de 3 et x₂ de 4. La prédiction varie de :','+7',['+3','+23','+15'],'3×5 − 4×2 = 15 − 8 = 7.'],
['m3','H₀ du test global de Fisher :','β₁ = β₂ = … = βp = 0',['β₀ = β₁ = … = βp = 0','au moins un βⱼ = 0','R² = 1'],'La constante n\'est pas testée.'],
['m3','Le test F global est significatif. On conclut :','au moins une variable explicative a un coefficient non nul',['toutes les variables sont significatives','le modèle est causal','les hypothèses sont vérifiées'],'Il faut ensuite regarder les tests individuels.'],
['m3','p-valeur = 0,03 pour H₀ : βⱼ = 0. Au seuil 5 % :','on rejette H₀',['on accepte H₀','H₀ a 3 % de chances d\'être vraie','le coefficient vaut 0,03'],'La p-valeur n\'est pas la probabilité de H₀.'],
['m3','La p-valeur se calcule :','en supposant H₀ vraie',['en supposant H₁ vraie','à partir de R² seul','sans aucune hypothèse'],'P_H0(|T| ≥ |t observé|).'],
['m3','p = 0,937 pour longitude. On conclut :','les données ne mettent pas en évidence de contribution de longitude, les autres variables étant présentes',['le coefficient de longitude vaut exactement 0','longitude n\'a aucun lien avec le prix dans toute situation','longitude est significative à 93,7 %'],'Ne pas rejeter n\'établit pas la nullité.'],
['m3','IC 95 % d\'un coefficient : [−0,0060 ; −0,0028]. Alors :','il est significativement négatif au seuil 5 %',['il n\'est pas significatif car très petit','il y a 95 % de chances que β̂ soit dans l\'IC','il est positif'],'0 est hors de l\'intervalle.'],
['m3','IC 95 % de longitude : [−109 ; 101]. Alors :','il contient 0 : non significatif, et estimation très imprécise',['l\'effet est très fort car l\'IC est large','significatif au seuil 5 %','H₀ est prouvée'],'IC large = forte incertitude.'],
['m3','« IC à 95 % » signifie :','en répétant le protocole, environ 95 % des intervalles construits contiendraient le vrai coefficient',['95 % des données sont dans l\'intervalle','95 % des futures observations seront dedans','R² vaut 0,95'],'C\'est la procédure qui a 95 % de couverture.'],
['m3','Pour une seule restriction, la relation entre Fisher et Student est :','F = T²',['F = 2T','F = √T','T = F²'],'Cache : (−8,284)² ≈ 68,63.'],
['m3','Une grande estimation avec une très grande erreur type :','peut rester imprécise et non significative',['est forcément significative','prouve un effet fort','a un IC étroit'],'T = estimation / SE.'],
['m3','Dans la table ANOVA, les ddl de la résiduelle sont :','n − p − 1',['p','n − 1','n − p'],'Totale n − 1 = p + (n − p − 1).'],
['m3','Sous H₀, la statistique du test global suit :','F(p, n − p − 1)',['F(n, p)','T(n − 1)','χ²(n)'],'Sous le modèle gaussien et le rang plein.'],
['m3','On augmente le niveau de confiance de 95 % à 99 %. L\'intervalle :','s\'élargit',['se rétrécit','ne change pas','se décale vers 0'],'Le fractile de Student augmente.'],
['m3','Un coefficient est significatif à 5 % mais pas à 1 %. Sa p-valeur est :','entre 0,01 et 0,05',['inférieure à 0,01','supérieure à 0,05','égale à 0'],'On rejette si p < α.'],
['m4','Le test F partiel compare :','deux modèles emboîtés ajustés sur les mêmes observations',['deux réponses différentes','deux jeux de données différents','deux modèles sans lien'],'Le modèle réduit est un cas particulier du complet.'],
['m4','Rejeter H₀ : β₂ = β₃ = 0 signifie :','au moins un des deux apporte une information en plus de la taille',['les deux sont individuellement significatifs','la taille est inutile','β₂ = β₃'],'Test conjoint.'],
['m4','Pour une nouvelle configuration, l\'intervalle de prédiction comparé à l\'IC de la moyenne est :','plus large',['plus étroit','identique','centré ailleurs'],'Même centre, terme √(1 + h₀).'],
['m4','Vous voulez le temps moyen de nombreux appels identiques. Vous utilisez :','l\'intervalle de confiance de la moyenne',['l\'intervalle de prédiction individuel','le test global','le R² ajusté'],'Prédiction individuelle : un seul nouvel appel.'],
['m4','Le modèle a vu des tailles de 1 à 6 Mo. Pour 200 Mo, l\'intervalle calculé :','ne garantit rien : extrapolation qui demande de nouvelles données',['est fiable car calculé avec précision','est fiable si F est grand','est identique à celui de 4 Mo'],'Un intervalle ne compense pas une mauvaise spécification.'],
['m4','Comparer un facteur à 3 niveaux à la constante seule teste combien de coefficients ?','2',['3','1','0'],'3 niveaux → 2 indicatrices.'],
['m5','Le graphique résidus / valeurs ajustées montre un éventail. On soupçonne :','une variance non constante',['une moyenne non linéaire','une non-normalité seulement','un rang non plein'],'Piste : covariance robuste ou moindres carrés pondérés.'],
['m5','Le graphique des résidus montre une courbure en U. On envisage :','une transformation ou un terme polynomial',['supprimer la constante','augmenter α','ne rien faire si R² est élevé'],'La moyenne est mal spécifiée.'],
['m5','Un QQ-plot des résidus sert à :','repérer des écarts importants à la normalité',['tester la colinéarité','calculer R²','prouver l\'indépendance'],'Il compare les quantiles aux quantiles normaux.'],
['m5','Résidus en fonction de l\'ordre d\'observation avec de longues séries positives puis négatives :','dépendance possible des erreurs',['homoscédasticité prouvée','normalité prouvée','pas de problème'],'Structure temporelle.'],
['m5','Un graphique de résidus sans anomalie :','ne démontre pas que toutes les hypothèses sont vraies',['valide définitivement le modèle','prouve la causalité','rend le test inutile'],'Les erreurs théoriques ne sont pas observées.'],
['m5','TP : la plus grande distance de Cook vaut 0,227 (seuil 0,5). On conclut :','aucune observation n\'est fortement influente selon ce seuil',['l\'observation 271 doit être supprimée','toutes les observations sont influentes','R² = 0,227'],'271 reste atypique mais pas fortement influente.'],
['m5','Un point à levier élevé mais à petit résidu :','a un x inhabituel mais suit la tendance',['a un y mal ajusté','est forcément très influent','a un résidu standardisé énorme'],'Levier concerne les x, résidu concerne y.'],
['m6','On ajoute une variable de pur bruit. Sur l\'apprentissage, R² :','augmente ou reste égal',['diminue','devient négatif','ne peut pas être calculé'],'La SCR ne peut pas augmenter.'],
['m6','Pour comparer des modèles avec un nombre différent de variables, on préfère :','le R² ajusté, AIC ou BIC',['le R² seul','la somme des résidus','la constante'],'Ils pénalisent la complexité.'],
['m6','Modèle A : AIC = 210. Modèle B : AIC = 204. On préfère :','B',['A','les deux sont équivalents','impossible sans les BIC'],'Le plus petit AIC.'],
['m6','n = 24 : ajouter un paramètre coûte pour le BIC environ :','ln(24) ≈ 3,18',['2','24','1'],'Contre 2 pour l\'AIC.'],
['m6','Le BIC, comparé à l\'AIC, a tendance à choisir :','des modèles plus simples',['des modèles plus complexes','toujours le modèle complet','le même modèle obligatoirement'],'Sa pénalité est plus forte dès n ≥ 8.'],
['m6','Peut-on comparer l\'AIC d\'un modèle au BIC d\'un autre ?','Non, on compare toujours le même critère',['Oui, le plus petit gagne','Oui si n est grand','Oui si les R² sont égaux'],'Ce sont deux échelles différentes.'],
['m6','La procédure descendante (backward) :','part du modèle complet et retire des variables',['part de la constante et ajoute','teste les 2ᵖ modèles','garantit le meilleur modèle'],'Heuristique sans garantie d\'optimum.'],
['m6','Avec p = 5 variables candidates, le nombre de sous-ensembles possibles est :','32',['5','10','25'],'2⁵ = 32, constante seule comprise.'],
['m6','En régression gaussienne avec q variables, le nombre k de paramètres de l\'AIC est :','q + 2',['q','q + 1','n − q'],'β0…βq et σ².'],
['m6','Après une sélection pas à pas, les p-valeurs du modèle retenu :','ne sont pas automatiquement confirmatoires',['sont exactes','valent toutes 0','prouvent la causalité'],'La sélection a dépendu des données.'],
['tp','Pourquoi séparer apprentissage (80 %) et test (20 %) ?','pour évaluer la prédiction sur des observations jamais vues',['pour augmenter R²','pour supprimer les valeurs manquantes','pour rendre les erreurs normales'],'Le test n\'intervient pas dans l\'estimation.'],
['tp','R² passe de 0,437 (distance) à 0,512 (log(distance)). On conclut :','la transformation log décrit mieux la relation avec le même nombre de variables',['le log crée une causalité','le modèle log prédit 51 % des prix exactement','la comparaison est impossible'],'Même réponse, mêmes données, même complexité.'],
['tp','RMSE test = 7,18 et RMSE de référence (moyenne) = 13,88. Cela signifie :','le modèle fait nettement mieux que prédire la moyenne',['le modèle est pire que la moyenne','72 % des prix sont exacts','le modèle est surajusté'],'R² test ≈ 0,73.'],
['tp','Test anova(m0, m) : F = 63,73, p < 2,2e-16. On conclut :','au moins un des 6 coefficients est non nul',['les 6 variables sont toutes utiles','le modèle est parfait','m0 est meilleur'],'Test global.'],
['tp','Quelle commande donne les intervalles de confiance des coefficients ?','confint(m)',['predict(m)','anova(m)','vcov(m)'],'predict donne des intervalles pour y, pas pour les β.'],
['tp','step(m, direction="backward", k=log(nrow(ap))) sélectionne selon :','le BIC',['l\'AIC','le R²','le test de Student'],'k = 2 par défaut (AIC).'],
['tp','plot(m, which = 2) affiche :','le QQ-plot des résidus',['résidus vs valeurs ajustées','résidus vs leviers','le nuage y vs x'],'1 : résidus/ajustés, 5 : résidus/leviers.'],
['tp','Dans summary(m), la colonne « t value » vaut :','Estimate / Std. Error',['Std. Error / Estimate','Estimate × Std. Error','la p-valeur'],'Statistique pour tester β = 0.']
];
