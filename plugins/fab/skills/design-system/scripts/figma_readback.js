async function auditFabFigma(api, {
  screens = [], libraryMasters = [], linkedParts = [], initialPaints = [],
  textStyles = [], layerVisibility = [], canvasPages = [], styleInventory = {},
  layoutGuides = [], iconMasters = [], iconUses = [], validationFrames = [], nativeLabels = [],
  buttonSpecimens = [], fieldStateSets = [], catalogColumns = [], instanceProperties = [],
  transitionLabels = []
} = {}) {
  const checks = [];
  const record = (kind, node, expected, observed) => {
    checks.push({ kind, node, expected, observed, ok: expected === observed });
  };
  const inside = (node, ancestorId) => {
    for (let parent = node?.parent; parent; parent = parent.parent) {
      if (parent.id === ancestorId) return ancestorId;
    }
    return null;
  };
  const styleById = (id) => typeof id === "string" && id
    ? api.getStyleByIdAsync(id) : null;
  const isVisible = (node) => {
    let visible = node && "visible" in node ? true : null;
    for (let layer = node; visible && layer && "visible" in layer; layer = layer.parent) {
      visible = layer.visible;
    }
    return visible;
  };

  for (const [family, read] of [
    ["text", () => api.getLocalTextStylesAsync()],
    ["paint", () => api.getLocalPaintStylesAsync()]
  ]) {
    if (styleInventory[family] === undefined) continue;
    const names = (await read()).map((style) => style.name).sort();
    record(`style-inventory-${family}`, family,
      [...styleInventory[family]].sort().join(", "), names.join(", "));
  }

  for (const { node: id, level } of layoutGuides) {
    const node = await api.getNodeByIdAsync(id);
    const guide = await styleById(node && "gridStyleId" in node ? node.gridStyleId : null);
    const channel = { Atoms: "r", Molecules: "b", Organisms: "g" }[level];
    const grids = guide?.type === "GRID" ? guide.layoutGrids : [];
    const [grid] = grids;
    const color = grid?.color;
    const rgb = color && ["r", "g", "b"].map((key) => Math.round(color[key] * 255));
    const colorMatches = !!(channel && color
      && (level === "Molecules" ? rgb.join(",") === "53,106,230"
        : ["r", "g", "b"].every((key) => key === channel || color[channel] > color[key])));
    record("layout-guide-style", id, level, guide?.type === "GRID" ? guide.name : null);
    record("layout-guide-color", id, true, colorMatches);
    record("layout-guide-opacity", id, 14, color ? Math.round(color.a * 100) : null);
    record("layout-guide-single-stretch-column", id, true, grids.length === 1
      && grid.pattern === "COLUMNS" && grid.alignment === "STRETCH"
      && grid.count === 1 && (grid.offset ?? 0) === 0 && grid.visible !== false);
    record("layout-guide-gutter", id, 1, grid?.pattern === "COLUMNS"
      ? grid.gutterSize ?? null : null);
  }

  const boxIn = (node, owner) => {
    if (!node || !(node.id === owner?.id || inside(node, owner?.id))) return null;
    const box = node.absoluteBoundingBox;
    const parentBox = owner.absoluteBoundingBox;
    if (!box || !parentBox) return null;
    return [box.x - parentBox.x, box.y - parentBox.y, box.width, box.height]
      .map((value) => Math.round(value * 10) / 10).join(", ");
  };
  const checkButton = async ({ node: id, surface, label }) => {
    const owner = await api.getNodeByIdAsync(id);
    const shape = await api.getNodeByIdAsync(surface);
    const bounds = boxIn(owner, owner);
    record("button-visible-bounds", id, bounds ?? "valid bounds", boxIn(shape, owner));
    const labelBounds = label ? boxIn(await api.getNodeByIdAsync(label), owner) : null;
    return { bounds, labelBounds };
  };
  const checkButtonIcon = async (kind, owner, { node: id, master }) => {
    const icon = await api.getNodeByIdAsync(id);
    const source = icon?.type === "INSTANCE" ? await icon.getMainComponentAsync() : null;
    record(kind, owner, master, isVisible(icon) && inside(icon, owner) ? source?.id ?? null : null);
  };
  for (const { enabled, loading } of buttonSpecimens) {
    const before = await checkButton(enabled);
    const after = await checkButton(loading);
    record("button-loading-bounds", loading.node, before.bounds ?? "valid bounds", after.bounds);
    if (enabled.label || loading.label) {
      record("button-loading-label", loading.node,
        before.labelBounds ?? "valid label bounds", after.labelBounds);
    }
    if (enabled.icon) await checkButtonIcon("button-enabled-icon", enabled.node, enabled.icon);
    if (loading.progress) await checkButtonIcon("button-loading-progress", loading.node, loading.progress);
    if (loading.idle) {
      const idle = await api.getNodeByIdAsync(loading.idle);
      record("button-loading-idle-visibility", loading.node, false,
        inside(idle, loading.node) ? isVisible(idle) : null);
    }
  }

  for (const { set, states } of fieldStateSets) {
    const node = await api.getNodeByIdAsync(set);
    const variants = node?.type === "COMPONENT_SET" ? [...node.children] : [];
    variants.sort((a, b) => a.y - b.y);
    record("field-state-order", set, states.join(", "),
      variants.map((child) => child.variantProperties?.State ?? "").join(", "));
    record("field-single-column", set, true, variants.length > 0
      && variants.every((child, index) => child.x === variants[0].x
        && (index === 0 || child.y >= variants[index - 1].y + variants[index - 1].height)));
  }

  for (const id of iconMasters) {
    const node = await api.getNodeByIdAsync(id);
    const size = node?.type === "COMPONENT" && /^([1-9]\d*)\/[^/]+$/.exec(node.name)?.[1];
    record("icon-size-in-name", id, true,
      !!size && Number(size) === node.width && node.width === node.height);
  }

  for (const { node: id, size, slot } of iconUses) {
    const node = await api.getNodeByIdAsync(id);
    const master = node?.type === "INSTANCE" ? await node.getMainComponentAsync() : null;
    const prefix = master && /^([1-9]\d*)\/[^/]+$/.exec(master.name)?.[1];
    record("icon-source-size", id, size,
      prefix && master.width === master.height && Number(prefix) === master.width
        ? master.width : null);
    record("icon-instance-size", id, `${size} × ${size}`,
      master ? `${node.width} × ${node.height}` : null);
    if (slot) {
      const owner = await api.getNodeByIdAsync(slot);
      record("icon-visible-slot-bounds", slot,
        boxIn(owner, owner) ?? "valid bounds", boxIn(node, owner));
    }
  }

  for (const { node: id, fields } of validationFrames) {
    const node = await api.getNodeByIdAsync(id);
    const verticalFrame = (layer) => layer?.type === "FRAME" && layer.layoutMode === "VERTICAL";
    record("validation-vertical-frame", id, true, verticalFrame(node));
    for (const field of fields) {
      const block = await api.getNodeByIdAsync(field);
      record("validation-field-stack", field, id,
        verticalFrame(block) && block.parent?.id === id ? id : null);
    }
  }

  for (const { scope, labels } of nativeLabels) {
    const node = await api.getNodeByIdAsync(scope);
    const duplicates = node && "children" in node ? node.children
      .filter((child) => child.type === "TEXT" && child.visible && labels.includes(child.characters))
      .map((child) => child.characters).join(", ") : null;
    record("native-label-duplicates", scope, "", duplicates);
  }

  for (const { master, column, type = "COMPONENT" } of libraryMasters) {
    const node = await api.getNodeByIdAsync(master);
    record("library-master-type", master, type, node?.type ?? null);
    record("library-master-column", master, column, inside(node, column));
  }

  const contains = (outer, inner) => !!(outer && inner && inner.width > 0 && inner.height > 0
    && inner.x >= outer.x - 0.1 && inner.y >= outer.y - 0.1
    && inner.x + inner.width <= outer.x + outer.width + 0.1
    && inner.y + inner.height <= outer.y + outer.height + 0.1);
  const overlaps = (a, b) => !!(a && b
    && Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 0.1
    && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 0.1);
  for (const { column, families } of catalogColumns) {
    const columnNode = await api.getNodeByIdAsync(column);
    const columnBox = columnNode?.absoluteBoundingBox;
    const checkedFamilies = [];
    for (const { frame, specimens } of families) {
      const family = await api.getNodeByIdAsync(frame);
      const familyBox = family?.absoluteBoundingBox;
      record("catalog-family-bounds", frame, true, !!(family?.type === "FRAME"
        && family.visible !== false && inside(family, column) && contains(columnBox, familyBox)));
      const boxes = [familyBox];
      for (const id of specimens) {
        const node = await api.getNodeByIdAsync(id);
        const box = node?.absoluteBoundingBox;
        let parent = node;
        let fits = true;
        while (parent && parent.id !== frame) {
          fits &&= parent.visible !== false && contains(parent.parent?.absoluteBoundingBox, box);
          parent = parent.parent;
        }
        record("catalog-specimen-bounds", id, true, !!(fits && parent?.id === frame
          && family?.type === "FRAME" && family.visible !== false
          && columnNode?.visible !== false && contains(columnBox, box)));
        boxes.push(box);
      }
      const collisions = checkedFamilies.filter((previous) =>
        boxes.some((box) => previous.boxes.some((peer) => overlaps(box, peer))));
      record("catalog-family-overlap", frame, "", collisions.map((peer) => peer.frame).join(", "));
      checkedFamilies.push({ frame, boxes });
    }
  }

  for (const { instance, owner, master } of linkedParts) {
    const node = await api.getNodeByIdAsync(instance);
    const source = node?.type === "INSTANCE" ? await node.getMainComponentAsync() : null;
    record("linked-part-owner", instance, owner, inside(node, owner));
    record("linked-part-master", instance, master, source?.id ?? null);
  }

  for (const { screen, template, aliases = [], content = [] } of screens) {
    const owner = await api.getNodeByIdAsync(screen);
    record("screen-master", screen, "COMPONENT", owner?.type ?? null);
    const instances = owner?.type === "COMPONENT"
      ? owner.findAllWithCriteria({ types: ["INSTANCE"] })
      : [];
    const linked = await Promise.all(instances.map(async (instance) => {
      const master = await instance.getMainComponentAsync();
      return { instance, master: master?.id };
    }));
    const shell = linked.find((link) => link.master === template);
    record("template-inside-screen", screen, template,
      shell?.master ?? null);

    for (const id of content) {
      const body = await api.getNodeByIdAsync(id);
      let parent = body?.parent;
      while (parent && parent.id !== screen && parent.id !== shell?.instance.id) {
        parent = parent.parent;
      }
      record("content-inside-template", id, shell?.instance.id ?? template,
        parent?.id === shell?.instance.id ? parent?.id ?? null : null);
    }

    for (const alias of aliases) {
      const node = await api.getNodeByIdAsync(alias);
      const master = node?.type === "INSTANCE" ? await node.getMainComponentAsync() : null;
      record("alias-direct-master", alias, screen, master?.id ?? null);
    }
  }

  for (const { node: id, channel, style: expected } of initialPaints) {
    const node = await api.getNodeByIdAsync(id);
    const styleProperty = { fills: "fillStyleId", strokes: "strokeStyleId" }[channel];
    const styleId = styleProperty ? node?.[styleProperty] : null;
    const style = typeof styleId === "string" && styleId
      ? await api.getStyleByIdAsync(styleId)
      : null;
    const paints = node?.[channel];
    const solids = Array.isArray(paints)
      ? paints.filter((paint) => paint.type === "SOLID" && paint.visible !== false)
      : [];
    const binding = !solids.length ? "no-visible-solid"
      : solids.some((paint) => paint.boundVariables?.color) ? "color-variable"
      : style?.type === "PAINT" && !style.remote ? "local-paint-style"
      : "no-local-paint-style";
    record(`initial-paint-${channel}`, id, "local-paint-style", binding);
    if (expected !== undefined) {
      record(`paint-role-${channel}`, id, expected,
        binding === "local-paint-style" ? style.name : null);
    }
  }

  for (const { node: id, style: expected, text: expectedText, fontFamily } of textStyles) {
    const node = await api.getNodeByIdAsync(id);
    const styleId = node?.type === "TEXT" ? node.textStyleId : null;
    const style = typeof styleId === "string" && styleId
      ? await api.getStyleByIdAsync(styleId)
      : null;
    record("text-style", id, expected, style?.type === "TEXT" ? style.name : null);
    if (fontFamily !== undefined) {
      record("text-font-family", id, fontFamily,
        node?.type === "TEXT" ? node.fontName?.family ?? null : null);
    }
    if (expectedText !== undefined) {
      record("text-content", id, expectedText, node?.type === "TEXT" ? node.characters : null);
    }
  }

  for (const { node: id, visible: expected } of layerVisibility) {
    record("effective-visibility", id, expected, isVisible(await api.getNodeByIdAsync(id)));
  }

  for (const { node: id, name, value } of instanceProperties) {
    const node = await api.getNodeByIdAsync(id);
    const properties = node?.type === "INSTANCE" ? Object.entries(node.componentProperties) : [];
    const matches = properties.filter(([key]) => key === name || key.startsWith(`${name}#`));
    record("instance-property", id, value, matches.length === 1 ? matches[0][1].value : null);
  }

  for (const { node: id, scope, text } of transitionLabels) {
    const node = await api.getNodeByIdAsync(id);
    record("transition-label", id, text,
      node?.type === "TEXT" && isVisible(node) && inside(node, scope)
        ? node.characters : null);
  }

  let commonGray;
  for (const id of canvasPages) {
    const page = await api.getNodeByIdAsync(id);
    const [paint] = page?.type === "PAGE" ? page.backgrounds : [];
    const color = paint?.type === "SOLID" && paint.visible !== false ? paint.color : null;
    const rgb = color ? [color.r, color.g, color.b].map((value) => Math.round(value * 255)) : null;
    const gray = rgb && rgb.every((value) => value === rgb[0]) ? rgb.join(",") : null;
    if (!commonGray && gray) commonGray = gray;
    record("shared-neutral-canvas", id, commonGray ?? "neutral-gray", gray ?? rgb?.join(",") ?? null);
  }
  return { ok: checks.length > 0 && checks.every((check) => check.ok), checks };
}
