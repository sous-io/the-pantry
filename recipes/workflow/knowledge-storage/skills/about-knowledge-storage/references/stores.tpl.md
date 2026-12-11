{%- assign dataDir = sousTemplateDir | append: "/../scripts/data" -%}
{%- getFiles storeFiles root=dataDir include="stores.mjs" import="stores" -%}
{%- getFiles labelFiles root=dataDir include="labels.mjs" import="labels" -%}
{%- getFiles relationshipFiles root=dataDir include="relationships.mjs" import="relationships" -%}
{%- getFiles kindFiles root=dataDir include="kinds.mjs" import="kinds" -%}
{%- assign storeFile = storeFiles | first -%}
{%- assign labelFile = labelFiles | first -%}
{%- assign relationshipFile = relationshipFiles | first -%}
{%- assign kindFile = kindFiles | first -%}
{%- assign allStores = storeFile.stores -%}
{%- assign allLabels = labelFile.labels -%}
{%- assign allRelationships = relationshipFile.relationships -%}
{%- assign allKinds = kindFile.kinds -%}
{%- assign excludedWords = excludedStorageTypes | default: "" | split: "," -%}
{%- capture excludedKeys -%}
{%- for store in allStores -%}
{%- assign isExcluded = false -%}
{%- for raw in excludedWords -%}
{%- assign word = raw | strip | downcase | replace: " ", "-" | replace: "_", "-" -%}
{%- if word == store.id %}{% assign isExcluded = true %}{% endif -%}
{%- for alias in store.aliases -%}{%- if word == alias.id %}{% assign isExcluded = true %}{% endif -%}{%- endfor -%}
{%- endfor -%}
{%- if isExcluded %},{{ store.id }}{% endif -%}
{%- endfor -%}
{%- endcapture -%}
{%- assign excludedKeys = excludedKeys | append: "," -%}
# Every Store

This file lists every store in the data of the `knowledge-stores.mjs` script, for an agent that
cannot run the script. The script gives a better answer: it reads the labels the same way, and it
adds the notes, the order and the related stores that this list leaves out. Run the script whenever
you can.

To work out by hand which stores fit a search:

1. Add every label that a label you passed implies. For example, `law` implies `rule`.
2. A store matches only when its labels include every label you passed.
3. A store is left out when its labels include any label you excluded.
4. A store is left out when it must not be used for any label you passed.
5. A part of a place, or a format, never matches alone. It is matched together with each place it
   lives in: the two stores' labels are combined, without the labels the part must not be used
   for, and the three rules above run on the combination.

The second sentence of each description below is the general one. The script prints this project's
own sentence where this project has set one.
{%- assign excludedList = excludedKeys | split: "," | compact %}
{%- assign excludedShown = "" -%}
{%- for key in excludedList -%}{%- if key != "" %}{% assign excludedShown = excludedShown | append: ", `" | append: key | append: "`" %}{% endif -%}{%- endfor -%}
{%- if excludedShown != "" %}

This project's settings exclude these store types, so this list leaves them out: {{ excludedShown | remove_first: ", " }}.
{%- endif %}
{% for store in allStores -%}
{%- assign marker = "," | append: store.id | append: "," -%}
{%- if excludedKeys contains marker %}{% continue %}{% endif -%}
{%- comment %} The store's labels, with every label they imply. {% endcomment -%}
{%- capture labelList -%},{{ store.labels.include | join: "," }},{%- endcapture -%}
{%- for id in store.labels.include -%}
{%- assign label = allLabels | where: "id", id | first -%}
{%- for relationship in label.relationships -%}
{%- if relationship.type == "IMPLIES" -%}
{%- for target in relationship.labels -%}
{%- assign targetMarker = "," | append: target | append: "," -%}
{%- unless labelList contains targetMarker %}{% assign labelList = labelList | append: target | append: "," %}{% endunless -%}
{%- endfor -%}
{%- endif -%}
{%- endfor -%}
{%- endfor -%}
{%- comment %} The labels this store must not be used for: its own, then those its labels exclude. {% endcomment -%}
{%- capture excludeList -%},{{ store.labels.exclude | join: "," }},{%- endcapture -%}
{%- if excludeList == ",," %}{% assign excludeList = "," %}{% endif -%}
{%- assign carried = labelList | split: "," | compact -%}
{%- for id in carried -%}
{%- if id == "" %}{% continue %}{% endif -%}
{%- assign label = allLabels | where: "id", id | first -%}
{%- for relationship in label.relationships -%}
{%- if relationship.type == "EXCLUDES" -%}
{%- for target in relationship.labels -%}
{%- assign targetMarker = "," | append: target | append: "," -%}
{%- unless excludeList contains targetMarker %}{% assign excludeList = excludeList | append: target | append: "," %}{% endunless -%}
{%- endfor -%}
{%- endif -%}
{%- endfor -%}
{%- endfor -%}
{%- assign kind = allKinds[store.kind] %}
## "{{ store.name }}" (key: `{{ store.id }}`)

{{ store.description }} {{ store.usualForm }}

- Kind: {{ kind.description }}.
{%- if store.kind != "PLACE" %}
{%- capture places -%}
{%- for relationship in allRelationships -%}
{%- if relationship.type == "LIVES_IN" and relationship.stores[0] == store.id -%}
{%- assign placeMarker = "," | append: relationship.stores[1] | append: "," -%}
{%- unless excludedKeys contains placeMarker -%}
{%- assign place = allStores | where: "id", relationship.stores[1] | first -%}
, "{{ place.name }}" (key: `{{ place.id }}`)
{%- endunless -%}
{%- endif -%}
{%- endfor -%}
{%- endcapture %}
- Lives in: {{ places | remove_first: ", " }}.
{%- endif %}
- Labels:
{%- for id in carried -%}{%- if id != "" %} `{{ id }}`{% unless forloop.last %},{% endunless %}{% endif -%}{%- endfor %}.
{%- assign excluded = excludeList | split: "," | compact -%}
{%- capture neverLines -%}
{%- for id in excluded -%}
{%- if id == "" %}{% continue %}{% endif -%}
{%- assign label = allLabels | where: "id", id | first -%}
{%- assign sentence = "" -%}
{%- for pair in label.notes -%}{%- if pair[1].type == "INFORMATION_IS" -%}{%- assign sentence = sentence | append: " " | append: pair[1].text -%}{%- endif -%}{%- endfor %}
  - `{{ id }}`:{{ sentence }}
{%- endfor -%}
{%- for id in carried -%}
{%- if id == "" %}{% continue %}{% endif -%}
{%- assign label = allLabels | where: "id", id | first -%}
{%- for pair in label.notes -%}{%- if pair[1].type == "NEVER_USE" %}
  - {{ pair[1].text }} (from `{{ id }}`)
{%- endif -%}{%- endfor -%}
{%- endfor -%}
{%- for pair in store.notes -%}{%- if pair[1].type == "NEVER_USE" %}
  - {{ pair[1].text }}
{%- endif -%}{%- endfor -%}
{%- endcapture -%}
{%- if neverLines != "" %}
- You MUST NOT use this store when:
{{- neverLines }}
{%- endif %}
{% endfor -%}
