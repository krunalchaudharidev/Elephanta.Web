import React, { useState, useEffect } from "react";
import PageHeader from "../../components/admin/shared/PageHeader";
import ToggleSwitch from "../../components/admin/shared/ToggleSwitch";
import RemoteImage from "../../components/admin/shared/RemoteImage";
import { usePageTitle } from "../../contexts/PageTitleContext";
import { useParams } from 'react-router-dom'
import { getProduct, getCategories, updateProduct as apiUpdateProduct, getProductFaqs, createProductFaq, updateProductFaq, deleteProductFaq } from '../../services/productapi'
import { uploadMedia, deleteMedia } from '../../services/mediaapi'
import RichTextEditor from '../../components/admin/shared/RichTextEditor'
import FileUpload from '../../components/admin/shared/FileUpload'

// Inline SVG icon components (small, minimal paths)
const Svg = ({ children, className, viewBox = "0 0 24 24", ...rest }) => (
  <svg viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} xmlns="http://www.w3.org/2000/svg" {...rest}>
    {children}
  </svg>
);

const ArrowLeft = (p) => (
  <Svg {...p}>
    <path d="M15 19l-7-7 7-7" />
  </Svg>
);

const Save = (p) => (
  <Svg {...p}>
    <path d="M19 21H5a2 2 0 01-2-2V7a2 2 0 012-2h11l5 5v9a2 2 0 01-2 2z" />
    <path d="M17 21v-8H7v8" />
  </Svg>
);

const ImageIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 21" />
  </Svg>
);

const PackageIcon = (p) => (
  <Svg {...p}>
    <path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9L12 3z" />
    <path d="M12 12 3.5 7.5M12 12v9m0-9 8.5-4.5" />
  </Svg>
);

const CircleHelp = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9a2.5 2.5 0 014 1c0 2-2 2-2 3" />
    <path d="M12 17h.01" />
  </Svg>
);

const Tag = (p) => (
  <Svg {...p}>
    <path d="M20 10V6a2 2 0 00-2-2h-4L4 14v4a2 2 0 002 2h4l10-10z" />
    <path d="M7 7h.01" />
  </Svg>
);

const Search = (p) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6" />
    <path d="M21 21l-4.3-4.3" />
  </Svg>
);

const Settings2 = (p) => (
  <Svg {...p}>
    <path d="M12 15.5A3.5 3.5 0 1112 8.5a3.5 3.5 0 010 7z" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06A2 2 0 014.27 17.9l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82L4.3 4.27a2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H12a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09c.12.67.51 1.25 1.1 1.59z" />
  </Svg>
);

const FileText = (p) => (
  <Svg {...p}>
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8M8 17h8M8 9h4" />
  </Svg>
);

const UploadCloud = (p) => (
  <Svg {...p}>
    <path d="M21 16v-1a4 4 0 00-4-4h-1.26A6 6 0 106 15" />
    <path d="M12 12v9" />
    <path d="M9 15l3-3 3 3" />
  </Svg>
);

const Trash2 = (p) => (
  <Svg {...p}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
  </Svg>
);

const Plus = (p) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

const GripVertical = (p) => (
  <Svg {...p} viewBox="0 0 10 24">
    <circle cx="5" cy="4" r="1" />
    <circle cx="5" cy="12" r="1" />
    <circle cx="5" cy="20" r="1" />
  </Svg>
);

const Copy = (p) => (
  <Svg {...p}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V5a2 2 0 012-2h8" />
  </Svg>
);

const Bold = (p) => (
  <Svg {...p} viewBox="0 0 24 24">
    <path d="M6 4h7a4 4 0 010 8H6zM6 12h8a4 4 0 010 8H6z" />
  </Svg>
);

const Italic = (p) => (
  <Svg {...p}>
    <path d="M10 4l4 0M10 20l4 0M13 4l-2 16" />
  </Svg>
);

const Underline = (p) => (
  <Svg {...p}>
    <path d="M5 3v8a7 7 0 0014 0V3" />
    <path d="M5 21h14" />
  </Svg>
);

const List = (p) => (
  <Svg {...p}>
    <path d="M8 6h13M8 12h13M8 18h13" />
    <path d="M3 6h.01M3 12h.01M3 18h.01" />
  </Svg>
);

const ListOrdered = List;

const Link = (p) => (
  <Svg {...p}>
    <path d="M10 14a5 5 0 007 0l1-1a5 5 0 00-7-7l-1 1" />
    <path d="M14 10a5 5 0 00-7 0l-1 1a5 5 0 007 7l1-1" />
  </Svg>
);

// Sidebar icons removed (not used in this page)

const Settings = Settings2;

const Bell = (p) => (
  <Svg {...p}>
    <path d="M15 17H9a3 3 0 006 0z" />
    <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
  </Svg>
);

const ChevronDown = (p) => (
  <Svg {...p}>
    <path d="M6 9l6 6 6-6" />
  </Svg>
);

const ChevronUp = (p) => (
  <Svg {...p}>
    <path d="M18 15l-6-6-6 6" />
  </Svg>
);

const ChevronRight = (p) => (
  <Svg {...p}>
    <path d="M9 18l6-6-6-6" />
  </Svg>
);

const ProductDetails = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [isActive, setIsActive] = useState(true);
  const [isCategoryActive, setIsCategoryActive] = useState(true);
  const [basicErrors, setBasicErrors] = useState({});
  const [descriptionErrors, setDescriptionErrors] = useState({});
  const [pricingErrors, setPricingErrors] = useState({});
  const [inventoryErrors, setInventoryErrors] = useState({});

  const [product, setProduct] = useState({
    id: null,
    name: "",
    sku: "",
    slug: "",
    category: "",
    brand: "",
    shortDescription: "",
    description: "",
    price: 0,
    compareAtPrice: null,
    stockQuantity: 0,
    reservedQuantity: 0,
    weight: 0,
    packageLength: 0,
    packageBreadth: 0,
    packageHeight: 0,
    grossWeight: 0,
    isFeatured: false,
    useCommonFaqs: false,
    metaTitle: "",
    metaDescription: "",
    keywords: "",
    soldQuantity: 0,
  });

  const [slugTouched, setSlugTouched] = useState(false)

  function slugify(text) {
    return (text || '')
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  const { setTitle } = usePageTitle();

  useEffect(() => {
    setTitle(product?.name || null);
    return () => setTitle(null);
  }, [product?.name, setTitle]);

  const [images, setImages] = useState([]);
  const [deletedImageIds, setDeletedImageIds] = useState([]);
  const [isSavingImages, setIsSavingImages] = useState(false);
  const [shipmentErrors, setShipmentErrors] = useState({});

  const [faqs, setFaqs] = useState([
    {
      id: 1,
      question: "What is the return policy?",
      answer: "You can return the product within 30 days of delivery.",
      isActive: true,
      displayOrder: 1,
    },
    {
      id: 2,
      question: "What sizes are available?",
      answer: "Available sizes range from UK 6 to UK 12.",
      isActive: true,
      displayOrder: 2,
    },
    {
      id: 3,
      question: "Is it waterproof?",
      answer:
        "The shoes are water-resistant but not completely waterproof.",
      isActive: true,
      displayOrder: 3,
    },
  ]);

  const updateProduct = (field, value) => {
    if (field === 'slug') {
      setSlugTouched(true)
      setProduct((prev) => ({ ...prev, slug: value }))
      return
    }

    if (field === 'name') {
      setProduct((prev) => ({
        ...prev,
        name: value,
        slug: !slugTouched ? slugify(value) : prev.slug,
      }))
      return
    }

    setProduct((prev) => ({
      ...prev,
      [field]: value,
    }))
  };

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");

  useEffect(() => {
    let mounted = true;
    async function loadCats() {
      try {
        const res = await getCategories(1, 1000);
        if (!mounted) return;
        const items = res?.items || res?.Items || [];
        setCategories(items);
      } catch (e) {}
    }
    loadCats();
    return () => {
      mounted = false;
    };
  }, []);

  // load product when route id present
  const { id: routeId } = useParams();

  useEffect(() => {
    if (!routeId) return;
    let mounted = true;
    async function load() {
      try {
        const res = await getProduct(routeId)
        if (!mounted || !res) return

        const pid = res?.id ?? res?.Id
        const mapped = {
          id: pid,
          name: res?.name ?? res?.Name ?? '',
          sku: res?.sku ?? res?.SKU ?? '',
          slug: res?.slug ?? res?.Slug ?? '',
          shortDescription: res?.shortDescription ?? res?.ShortDescription ?? '',
          description: res?.description ?? res?.Description ?? '',
          price: res?.price ?? res?.Price ?? 0,
          compareAtPrice: res?.compareAtPrice ?? res?.CompareAtPrice ?? null,
          stockQuantity: res?.stockQuantity ?? res?.StockQuantity ?? 0,
          reservedQuantity: res?.reservedQuantity ?? res?.ReservedQuantity ?? 0,
          soldQuantity: res?.soldQuantity ?? res?.SoldQuantity ?? 0,
          packageLength: res?.packageLength ?? res?.PackageLength ?? 0,
          packageBreadth: res?.packageBreadth ?? res?.PackageBreadth ?? 0,
          packageHeight: res?.packageHeight ?? res?.PackageHeight ?? 0,
          grossWeight: res?.grossWeight ?? res?.GrossWeight ?? 0,
          isFeatured: res?.isFeatured ?? res?.IsFeatured ?? false,
          useCommonFaqs: res?.useCommonFaqs ?? res?.UseCommonFaqs ?? false,
          // keep category name for display
          category: res?.categoryName ?? res?.CategoryName ?? '',
        }

        setProduct(mapped)
        // determine if slug was manually edited (treat as touched when it differs from auto value)
        const auto = slugify(mapped.name)
        setSlugTouched(Boolean(mapped.slug) && mapped.slug !== auto)
        setIsActive(Boolean(res?.isActive ?? res?.IsActive))
        setCategoryId(res?.categoryId ?? res?.CategoryId ?? '')
        setIsCategoryActive(Boolean(res?.isCategoryActive ?? res?.IsCategoryActive ?? true))

        // build images array from ImageIds -> /api/Media/{id}
        const imageIds = res?.imageIds ?? res?.ImageIds ?? []
        if (imageIds && imageIds.length) {
          const primaryId = res?.primaryImageId ?? res?.PrimaryImageId ?? null
          const imgs = imageIds.map((mid, idx) => ({
            id: mid,
            url: `/api/Media/${mid}`,
            isPrimary: primaryId ? String(mid) === String(primaryId) : idx === 0,
          }))
          setImages(imgs)
        }

        // load FAQs for this product
        try {
          const faqsRes = await getProductFaqs(pid)
          if (mounted && faqsRes) {
            const list = Array.isArray(faqsRes) ? faqsRes : (faqsRes?.items || faqsRes?.Items || [])
            const mappedFaqs = (list || []).map((f) => ({
              id: f?.id ?? f?.Id,
              question: f?.question ?? f?.Question ?? '',
              answer: f?.answer ?? f?.Answer ?? '',
              isActive: Boolean(f?.isActive ?? f?.IsActive ?? true),
              displayOrder: f?.displayOrder ?? f?.DisplayOrder ?? 0,
            }))
            setFaqs(mappedFaqs)
          }
        } catch (e) {
          // ignore FAQ load errors
        }

      } catch (e) {
        // ignore for now
      }
    }

    load()
    return () => { mounted = false }
  }, [routeId])

  // -----------------------------------------
  // IMAGE HANDLING
  // -----------------------------------------

  const handleImageFiles = (files) => {
    const list = Array.from(files || []);
    const newImages = list
      .filter((file) => file.type && file.type.startsWith("image/"))
      .map((file) => ({
        id: Date.now() + Math.random(),
        url: URL.createObjectURL(file),
        isPrimary: false,
        file,
      }));

    if (newImages.length) setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (id) => {
    setImages((prev) => {
      const found = prev.find((image) => image.id === id);
      // if this was a remote image (no file property), record and attempt delete
      if (found && !found.file) {
        try {
          setDeletedImageIds((s) => [...s, found.id]);
          // call deleteMedia but don't block UI
          deleteMedia(found.id).catch((e) => console.error('Failed to delete media', e));
        } catch (e) {
          console.error(e);
        }
      }
      return prev.filter((image) => image.id !== id);
    });
  };

  const setPrimaryImage = (id) => {
    setImages((prev) =>
      prev.map((image) => ({
        ...image,
        isPrimary: image.id === id,
      }))
    );
  };

  // -----------------------------------------
  // FAQ HANDLING
  // -----------------------------------------

  const addFaq = () => {
    const nextOrder = faqs.length + 1;

    setFaqs((prev) => [
      ...prev,
      {
        id: Date.now(),
        isNew: true,
        question: "",
        answer: "",
        isActive: true,
        displayOrder: nextOrder,
      },
    ]);
  };

  const updateFaq = (id, field, value) => {
    setFaqs((prev) =>
      prev.map((faq) =>
        faq.id === id
          ? {
              ...faq,
              [field]: value,
            }
          : faq
      )
    );
  };

  const removeFaq = (id) => {
    setFaqs((prev) => {
      const found = prev.find((f) => f.id === id)
      if (found && !found.isNew) {
        try {
          setDeletedFaqIds((s) => [...s, found.id])
        } catch (e) {}
      }
      return prev.filter((faq) => faq.id !== id)
    })
  };

  const [deletedFaqIds, setDeletedFaqIds] = useState([])

  // -----------------------------------------
  // SAVE HANDLERS
  // - basic: updates only name, sku, slug, categoryId, isActive
  // - descriptions: updates shortDescription and description
  // - faqs: updates faqs array
  // -----------------------------------------

  const getBasicFieldError = (field, value) => {
    if (String(value ?? '').trim()) return ''
    return {
      name: 'Product Name is required',
      sku: 'SKU is required',
      categoryId: 'Category is required',
    }[field]
  }

  const getDescriptionFieldError = (field, value) => {
    const content = String(value ?? '')
    const hasContent = field === 'description'
      ? content.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;|&#xA0;/gi, '').trim()
      : content.trim()
    return hasContent ? '' : `${field === 'shortDescription' ? 'Short Description' : 'Full Description'} is required`
  }

  const handleDescriptionChange = (field, value) => {
    updateProduct(field, value)
    setDescriptionErrors((prev) => {
      if (!prev[field]) return prev
      return { ...prev, [field]: getDescriptionFieldError(field, value) }
    })
  }

  const handleBasicFieldChange = (field, value) => {
    updateProduct(field, value)
    setBasicErrors((prev) => {
      if (!prev[field]) return prev
      return { ...prev, [field]: getBasicFieldError(field, value) }
    })
  }

  const handleSaveBasic = async () => {
    const errors = {
      name: getBasicFieldError('name', product.name),
      sku: getBasicFieldError('sku', product.sku),
      categoryId: getBasicFieldError('categoryId', categoryId),
    }
    setBasicErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    const id = product?.id ?? routeId
    if (!id) {
      alert('Product id is required to update.')
      return
    }

    const payload = {
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      isActive: Boolean(isActive),
      categoryId: categoryId || null,
    }

    try {
      await apiUpdateProduct(id, payload)
      setProduct((prev) => ({ ...prev, ...payload }))
    } catch (e) {
      alert(e?.message || 'Failed to save product')
    }
  }

  const handleSaveDescriptions = async () => {
    const errors = {
      shortDescription: getDescriptionFieldError('shortDescription', product.shortDescription),
      description: getDescriptionFieldError('description', product.description),
    }
    setDescriptionErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    const id = product?.id ?? routeId
    if (!id) {
      alert('Product id is required to update.')
      return
    }

    const payload = {
      shortDescription: product.shortDescription,
      description: product.description,
    }

    try {
      await apiUpdateProduct(id, payload)
      setProduct((prev) => ({ ...prev, ...payload }))
    } catch (e) {
      alert(e?.message || 'Failed to save descriptions')
    }
  }

  const handleSaveFaqs = async () => {
    const id = product?.id ?? routeId
    if (!id) {
      alert('Product id is required to update.')
      return
    }

    if (product.useCommonFaqs) {
      try {
        await apiUpdateProduct(id, { UseCommonFaqs: true })
      } catch (e) {
        alert(e?.message || 'Failed to save FAQ settings')
      }
      return
    }

    // validate required fields (question + answer)
    const invalid = faqs.find((f) => !(String(f.question || '').trim() && String(f.answer || '').trim()))
    if (invalid) {
      alert('Question and Answer are required for all FAQs.')
      return
    }

    try {
      await apiUpdateProduct(id, { UseCommonFaqs: false })

      // perform deletions
      if (deletedFaqIds && deletedFaqIds.length) {
        await Promise.all(deletedFaqIds.map((fid) => deleteProductFaq(fid).catch((e) => console.error('delete faq failed', e))))
      }

      // create new FAQs
      const toCreate = faqs.filter((f) => f.isNew)
      if (toCreate.length) {
        await Promise.all(
          toCreate.map((f) =>
            createProductFaq(id, {
              question: f.question,
              answer: f.answer,
              isActive: Boolean(f.isActive),
              displayOrder: f.displayOrder ?? 0,
            }).catch((e) => console.error('create faq failed', e))
          )
        )
      }

      // update existing FAQs (send for all non-new entries)
      const toUpdate = faqs.filter((f) => !f.isNew)
      if (toUpdate.length) {
        await Promise.all(
          toUpdate.map((f) =>
            updateProductFaq(f.id, {
              question: f.question,
              answer: f.answer,
              isActive: Boolean(f.isActive),
              displayOrder: f.displayOrder ?? 0,
            }).catch((e) => console.error('update faq failed', e))
          )
        )
      }

      // refresh faqs from server
      try {
        const fresh = await getProductFaqs(id)
        const list = Array.isArray(fresh) ? fresh : (fresh?.items || fresh?.Items || [])
        const mappedFaqs = (list || []).map((f) => ({
          id: f?.id ?? f?.Id,
          question: f?.question ?? f?.Question ?? '',
          answer: f?.answer ?? f?.Answer ?? '',
          isActive: Boolean(f?.isActive ?? f?.IsActive ?? true),
          displayOrder: f?.displayOrder ?? f?.DisplayOrder ?? 0,
        }))
        setFaqs(mappedFaqs)
        setDeletedFaqIds([])
      } catch (e) {
        // ignore
      }
    } catch (e) {
      alert(e?.message || 'Failed to save FAQs')
    }
  }

  const getPriceError = (value) => {
    if (value === '' || value === null || value === undefined) {
      return 'Price is required'
    }
    if (!Number.isFinite(Number(value)) || Number(value) <= 0) {
      return 'Price must be greater than 0'
    }
    return ''
  }

  const handleSavePricing = async () => {
    const priceError = getPriceError(product.price)
    setPricingErrors({ price: priceError })
    if (priceError) return

    const id = product?.id ?? routeId
    if (!id) {
      alert('Product id is required to update.')
      return
    }

    const payload = {
      price: product.price ?? 0,
      compareAtPrice: product.compareAtPrice ?? null,
    }

    try {
      await apiUpdateProduct(id, payload)
      setProduct((prev) => ({ ...prev, ...payload }))
    } catch (e) {
      alert(e?.message || 'Failed to save pricing')
    }
  }

  const handlePriceChange = (value) => {
    const price = value === '' ? '' : Number(value)
    updateProduct('price', price)
    setPricingErrors((prev) => prev.price ? { ...prev, price: getPriceError(price) } : prev)
  }

  const getShipmentFieldError = (value, label) => {
    if (value === '' || value === null || value === undefined) {
      return `${label} is required`
    }
    if (!Number.isFinite(Number(value)) || Number(value) <= 0) {
      return `${label} must be greater than 0`
    }
    return ''
  }

  const handleShipmentFieldChange = (field, label, value) => {
    const numericValue = value === '' ? '' : Number(value)
    updateProduct(field, numericValue)
    setShipmentErrors((prev) => {
      if (!prev[field]) return prev
      return { ...prev, [field]: getShipmentFieldError(numericValue, label) }
    })
  }

  const handleSaveShipment = async () => {
    const id = product?.id ?? routeId
    if (!id) {
      alert('Product id is required to update.')
      return
    }

    const errors = {
      packageLength: getShipmentFieldError(product.packageLength, 'Package Length'),
      packageBreadth: getShipmentFieldError(product.packageBreadth, 'Package Breadth'),
      packageHeight: getShipmentFieldError(product.packageHeight, 'Package Height'),
      grossWeight: getShipmentFieldError(product.grossWeight, 'Gross Weight'),
    }
    setShipmentErrors(errors)
    if (Object.values(errors).some(Boolean)) {
      return
    }

    const payload = {
      packageLength: product.packageLength ?? 0,
      packageBreadth: product.packageBreadth ?? 0,
      packageHeight: product.packageHeight ?? 0,
      grossWeight: product.grossWeight ?? 0,
    }

    try {
      await apiUpdateProduct(id, payload)
      setProduct((prev) => ({ ...prev, ...payload }))
    } catch (e) {
      alert(e?.message || 'Failed to save shipment details')
    }
  }

  const handleSaveInventory = async () => {
    const stockQuantity = product.stockQuantity
    const stockQuantityError = stockQuantity === '' || stockQuantity === null || stockQuantity === undefined
      ? 'Stock Quantity is required'
      : !Number.isFinite(Number(stockQuantity))
        ? 'Enter a valid Stock Quantity'
        : ''
    setInventoryErrors({ stockQuantity: stockQuantityError })
    if (stockQuantityError) return

    const id = product?.id ?? routeId
    if (!id) {
      alert('Product id is required to update.')
      return
    }

    const payload = {
      stockQuantity: Number(stockQuantity),
      isFeatured: Boolean(product.isFeatured),
      isActive: Boolean(isActive),
    }

    try {
      await apiUpdateProduct(id, payload)
      setProduct((prev) => ({ ...prev, ...payload }))
      setIsActive(Boolean(payload.isActive))
    } catch (e) {
      alert(e?.message || 'Failed to save inventory')
    }
  }

  const handleSaveImages = async () => {
    const id = product?.id ?? routeId
    if (!id) {
      alert('Product id is required to update.')
      return
    }

    setIsSavingImages(true)
    try {
      // upload local files
      const localImages = images.filter((img) => img.file)
      const uploadResults = await Promise.all(
        localImages.map((img) =>
          uploadMedia({ file: img.file, moduleType: 'product' })
            .then((res) => ({ tempId: img.id, res }))
            .catch((err) => ({ tempId: img.id, err }))
        )
      )

      const tempToId = {}
      uploadResults.forEach((r) => {
        const body = r.res
        if (!body || r.err) return
        const idVal = body?.id ?? body?.Id ?? body?.mediaId ?? body?.MediaId ?? body?.imageId ?? body?.ImageId ?? null
        if (idVal) tempToId[r.tempId] = idVal
      })

      // determine ordered image ids (primary first, then original order)
      const imgsWithIdx = images.map((img, idx) => ({ ...img, idx }))
      imgsWithIdx.sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0) || a.idx - b.idx)

      const imageIds = imgsWithIdx
        .map((img) => {
          if (img.file) return tempToId[img.id] ?? null
          return img.id
        })
        .filter((x) => x)

      // determine primary image id (prefer explicit isPrimary, fallback to first)
      const primaryImg = imgsWithIdx.find((img) => img.isPrimary) ?? imgsWithIdx[0]
      let primaryId = null
      if (primaryImg) {
        if (primaryImg.file) primaryId = tempToId[primaryImg.id] ?? null
        else primaryId = primaryImg.id
      }

      // send PrimaryImageId (and imageIds) to updateProduct
      await apiUpdateProduct(id, { PrimaryImageId: primaryId, imageIds })

      // refresh images state to remote urls
      setImages(
        imageIds.map((mid, idx) => ({
          id: mid,
          url: `/api/Media/${mid}`,
          isPrimary: primaryId ? String(mid) === String(primaryId) : idx === 0,
        }))
      )
      setDeletedImageIds([])
    } catch (e) {
      alert(e?.message || 'Failed to save images')
    } finally {
      setIsSavingImages(false)
    }
  }

  // -----------------------------------------
  // TABS
  // -----------------------------------------

  const tabs = [
    {
      id: "general",
      label: "General",
      icon: FileText,
    },
    {
      id: "pricing",
      label: "Pricing & Inventory",
      icon: Tag,
    },
    {
      id: "images",
      label: "Images",
      icon: ImageIcon,
    },
    {
      id: "faqs",
      label: "FAQs",
      icon: CircleHelp,
    },
    {
      id: "shipment",
      label: "Shipment",
      icon: PackageIcon,
    },
  ];

  return (
    
        <div className="mx-auto max-w-[1500px]">

                <div className="w-full">
                  <PageHeader
                  title={product?.name || "Product Details"}
                  breadcrumbs={[
                    { label: "Dashboard", to: "/admin/dashboard" },
                    { label: "Products", to: "/admin/products" },
                    { label: product?.name || "Product Details" },
                  ]}
                />

                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm text-gray-500">Update product information, images, pricing and settings.</p>
                  </div>
                  
                </div>
              </div>

            
            {/* =====================================================
                BASIC PRODUCT INFORMATION
            ====================================================== */}

            <section className="mb-5 rounded-xl border border-slate-200 bg-white p-5">

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-[150px_1fr]">

                {/* Product Image */}

                <div className="flex justify-center xl:justify-start">

                  <div className="w-full max-w-[300px] xl:max-w-none mx-auto aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100">

                    <RemoteImage src={images.find((x) => x.isPrimary)?.url} alt={product.name} className="h-full w-full object-cover" />

                  </div>

                </div>


                {/* Product Fields */}

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

                  <FormField label="Product Name" required className="md:col-span-2">
                    <input value={product.name} onChange={(e) => handleBasicFieldChange("name", e.target.value)} className={`${inputClass} ${basicErrors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`} aria-invalid={Boolean(basicErrors.name)} />
                    {basicErrors.name && <p className="mt-1.5 text-sm text-red-500">{basicErrors.name}</p>}
                  </FormField>


                  <FormField label="SKU" required>
                    <input value={product.sku} onChange={(e) => handleBasicFieldChange("sku", e.target.value)} className={`${inputClass} ${basicErrors.sku ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`} aria-invalid={Boolean(basicErrors.sku)} />
                    {basicErrors.sku && <p className="mt-1.5 text-sm text-red-500">{basicErrors.sku}</p>}
                  </FormField>


                  <FormField label="Slug">

                    <div className="relative">

                      <input value={product.slug} onChange={(e) => updateProduct("slug", e.target.value)} className={`${inputClass} pr-10`} />

                      <button className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
                        <Copy className="h-4 w-4" />
                      </button>

                    </div>

                  </FormField>


                  <FormField label="Category" required className="md:col-span-2">

                    <select
                      value={categoryId}
                      onChange={(e) => {
                        const id = e.target.value;
                        setCategoryId(id);
                        setBasicErrors((prev) => prev.categoryId
                          ? { ...prev, categoryId: getBasicFieldError('categoryId', id) }
                          : prev);
                        const sel = categories.find((c) => String(c.id ?? c.Id) === String(id));
                        updateProduct("category", sel?.name ?? sel?.Name ?? "");
                      }}
                      className={`${selectClass} ${basicErrors.categoryId ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`}
                      aria-invalid={Boolean(basicErrors.categoryId)}
                    >
                      <option value="">— None —</option>
                      {categories.map((c) => (
                        <option key={c.id ?? c.Id} value={c.id ?? c.Id}>{c.name ?? c.Name}</option>
                      ))}
                    </select>
                    {basicErrors.categoryId && <p className="mt-1.5 text-sm text-red-500">{basicErrors.categoryId}</p>}

                  </FormField>
                  
                  <div>

                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>

                    <div className="flex h-[42px] items-center gap-3">

                      <ToggleSwitch checked={isActive} onChange={(v) => setIsActive(v)} />

                      <span className={`text-sm font-medium ${isActive ? "text-emerald-600" : "text-slate-500"}`}>
                        {isActive ? (
                          <>
                            <span>Active</span>
                            {!isCategoryActive && <span className="ml-2 text-red-600 font-semibold">(Category inactive)</span>}
                          </>
                        ) : (
                          'Inactive'
                        )}
                      </span>

                    </div>

                  </div>

                </div>

              </div>

              <div className="mt-2 flex justify-center md:justify-end">
                <button type="button" onClick={handleSaveBasic} className="w-full md:w-auto flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </button>
              </div>

            </section>


            {/* =====================================================
                TABS
            ====================================================== */}

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

              {/* Tab Header */}

              <div className="overflow-x-auto border-b border-slate-200">

                <div className="flex min-w-max px-4">

                  {tabs.map((tab) => {

                    const Icon = tab.icon;

                    const active = activeTab === tab.id;

                    return (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 border-b-2 px-5 py-4 text-sm transition ${active ? "border-blue-600 font-semibold text-blue-600" : "border-transparent font-medium text-slate-500 hover:text-slate-800"}`}>

                        <Icon className="h-4 w-4" />

                        {tab.label}

                      </button>
                    );

                  })}

                </div>

              </div>


              {/* =====================================================
                  GENERAL
              ====================================================== */}

              {activeTab === "general" && (

                <div className="p-5">

                  <div className="rounded-xl border border-slate-200 p-5">

                    <h2 className="mb-5 font-semibold text-slate-900">Descriptions</h2>


                    {/* Short Description */}

                    <div className="mb-5">

                      <div className="mb-1.5 flex justify-between">

                        <label className="text-sm font-medium text-slate-700">Short Description<span className="text-red-500"> *</span></label>

                        <span className="text-xs text-slate-400">{product.shortDescription.length} / 200</span>

                      </div>

                      <textarea rows={3} maxLength={200} value={product.shortDescription} onChange={(e) => handleDescriptionChange("shortDescription", e.target.value)} className={`${inputClass} resize-none ${descriptionErrors.shortDescription ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`} aria-invalid={Boolean(descriptionErrors.shortDescription)} />
                      {descriptionErrors.shortDescription && <p className="mt-1.5 text-sm text-red-500">{descriptionErrors.shortDescription}</p>}

                    </div>


                    {/* Full Description */}

                    <div>

                      <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Description<span className="text-red-500"> *</span></label>

                        <RichTextEditor value={product.description} onChange={(v) => handleDescriptionChange('description', v)} maxLength={5000} rows={8} hasError={Boolean(descriptionErrors.description)} />
                        {descriptionErrors.description && <p className="mt-1.5 text-sm text-red-500">{descriptionErrors.description}</p>}

                    </div>

                      <div className="mt-5 flex justify-end">
                        <button type="button" onClick={handleSaveDescriptions} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                          <Save className="h-4 w-4" />
                          Save Changes
                        </button>
                      </div>

                    </div>

                </div>

              )}


              {/* =====================================================
                  IMAGES
              ====================================================== */}

              {activeTab === "images" && (

                <div className="p-5">

                  <div className="rounded-xl border border-slate-200 p-5">

                    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                      <div>

                        <h2 className="font-semibold text-slate-900">Product Images</h2>

                        <p className="mt-1 text-sm text-slate-500">Upload and manage images for this product.</p>

                      </div>


                    </div>

                    {/* Upload - unified FileUpload component */}

                    <div className="mt-2">
                      <FileUpload accept=".jpg,.jpeg,.png" multiple={true} onChange={(files) => handleImageFiles(files)} items={images} onRemove={(id) => removeImage(id)} onSetPrimary={(id) => setPrimaryImage(id)} />
                    </div>

                    <div className="mt-5 flex justify-end">
                      <button type="button" disabled={isSavingImages} onClick={handleSaveImages} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                        <Save className="h-4 w-4" />
                        {isSavingImages ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>

                  </div>

                </div>

              )}


              {/* =====================================================
                  FAQ
              ====================================================== */}

              {activeTab === "faqs" && (

                <div className="p-5">

                  <div className="overflow-hidden rounded-xl border border-slate-200">

                    {/* Header */}

                    <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">

                      <div>

                        {product.useCommonFaqs ? (
                          <p className="text-sm text-slate-500">
                            Common FAQs are enabled. Product-specific FAQs are hidden.
                          </p>
                        ) : (
                          <>
                            <h2 className="font-semibold text-slate-900">Product FAQs</h2>
                            <p className="mt-1 text-sm text-slate-500">Manage frequently asked questions for this product.</p>
                          </>
                        )}

                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <label className="flex items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            name="UseCommonFaqs"
                            checked={Boolean(product.useCommonFaqs)}
                            onChange={(e) => updateProduct("useCommonFaqs", e.target.checked)}
                            className="h-4 w-4 accent-blue-600"
                          />
                          Use Common FAQs
                        </label>

                        {!product.useCommonFaqs && (
                          <button onClick={addFaq} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">

                            <Plus className="h-4 w-4" />

                            Add FAQ

                          </button>
                        )}
                      </div>

                    </div>

                    {product.useCommonFaqs ? (
                      <div className="flex justify-end border-t border-slate-200 p-5">
                        <button type="button" onClick={handleSaveFaqs} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                          <Save className="h-4 w-4" />
                          Save Changes
                        </button>
                      </div>
                    ) : (
                      <>

                    {/* FAQ List */}

                    <div className="border-t border-slate-200">


                      {faqs.length === 0 && (
                        <div className="p-10 text-center">

                          <CircleHelp className="mx-auto h-10 w-10 text-slate-300" />

                          <p className="mt-3 text-sm font-medium text-slate-600">No FAQs added</p>

                          <p className="mt-1 text-xs text-slate-400">Add a FAQ to help customers understand this product.</p>

                        </div>
                      )}


                      {faqs.map((faq) => (

                        <div key={faq.id} className="border-b border-slate-200 p-5 last:border-b-0">

                          <div className="flex items-start gap-4">

                            <div className="mt-2 cursor-move text-slate-400">
                              <GripVertical className="h-5 w-5" />
                            </div>


                            <div className="flex-1">

                              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_2fr]">

                                {/* Question */}

                                <div>

                                  <label className="mb-1.5 block text-xs font-semibold text-slate-500">QUESTION</label>

                                  <input value={faq.question} onChange={(e) => updateFaq(faq.id, "question", e.target.value)} placeholder="Enter question" className={inputClass} />

                                </div>


                                {/* Answer */}

                                <div>

                                  <label className="mb-1.5 block text-xs font-semibold text-slate-500">ANSWER</label>

                                  <textarea rows={2} value={faq.answer} onChange={(e) => updateFaq(faq.id, "answer", e.target.value)} placeholder="Enter answer" className={`${inputClass} resize-none`} />

                                </div>

                              </div>


                              {/* FAQ options */}

                              <div className="mt-4 flex flex-wrap items-center gap-5">

                                <label className="flex items-center gap-2 text-sm">

                                  <input type="checkbox" checked={faq.isActive} onChange={(e) => updateFaq(faq.id, "isActive", e.target.checked)} className="h-4 w-4 accent-blue-600" />

                                  Active

                                </label>


                                <div className="flex items-center gap-2">

                                  <span className="text-sm text-slate-500">Display Order</span>

                                  <input type="number" value={faq.displayOrder} onChange={(e) => updateFaq(faq.id, "displayOrder", Number(e.target.value))} className="w-20 rounded-md border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-blue-500" />

                                </div>

                              </div>

                            </div>


                            {/* Delete */}

                            <button onClick={() => removeFaq(faq.id)} className="text-red-500 hover:text-red-700">
                              <Trash2 className="h-5 w-5" />
                            </button>

                          </div>

                        </div>

                      ))}

                    </div>

                    <div className="mt-5 flex justify-end p-5">
                      <button type="button" onClick={handleSaveFaqs} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                        <Save className="h-4 w-4" />
                        Save Changes
                      </button>
                    </div>
                      </>
                    )}

                  </div>

                </div>

              )}


              {/* =====================================================
                  SHIPMENT
              ====================================================== */}

              {activeTab === "shipment" && (
                <div className="p-5">
                  <div className="rounded-xl border border-slate-200 p-5">
                    <h2 className="mb-5 font-semibold text-slate-900">Shipment Details</h2>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <FormField label="Package Length" required>
                        <input type="number" min="0" step="any" value={product.packageLength} onChange={(e) => handleShipmentFieldChange("packageLength", "Package Length", e.target.value)} className={`${inputClass} ${shipmentErrors.packageLength ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`} aria-invalid={Boolean(shipmentErrors.packageLength)} />
                        {shipmentErrors.packageLength && <p className="mt-1.5 text-sm text-red-500">{shipmentErrors.packageLength}</p>}
                      </FormField>
                      <FormField label="Package Breadth" required>
                        <input type="number" min="0" step="any" value={product.packageBreadth} onChange={(e) => handleShipmentFieldChange("packageBreadth", "Package Breadth", e.target.value)} className={`${inputClass} ${shipmentErrors.packageBreadth ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`} aria-invalid={Boolean(shipmentErrors.packageBreadth)} />
                        {shipmentErrors.packageBreadth && <p className="mt-1.5 text-sm text-red-500">{shipmentErrors.packageBreadth}</p>}
                      </FormField>
                      <FormField label="Package Height" required>
                        <input type="number" min="0" step="any" value={product.packageHeight} onChange={(e) => handleShipmentFieldChange("packageHeight", "Package Height", e.target.value)} className={`${inputClass} ${shipmentErrors.packageHeight ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`} aria-invalid={Boolean(shipmentErrors.packageHeight)} />
                        {shipmentErrors.packageHeight && <p className="mt-1.5 text-sm text-red-500">{shipmentErrors.packageHeight}</p>}
                      </FormField>
                      <FormField label="Gross Weight" required>
                        <input type="number" min="0" step="any" value={product.grossWeight} onChange={(e) => handleShipmentFieldChange("grossWeight", "Gross Weight", e.target.value)} className={`${inputClass} ${shipmentErrors.grossWeight ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`} aria-invalid={Boolean(shipmentErrors.grossWeight)} />
                        {shipmentErrors.grossWeight && <p className="mt-1.5 text-sm text-red-500">{shipmentErrors.grossWeight}</p>}
                      </FormField>
                    </div>
                    <div className="mt-5 flex justify-end">
                      <button type="button" onClick={handleSaveShipment} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                        <Save className="h-4 w-4" />
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              )}


              {/* =====================================================
                  PRICING & INVENTORY
              ====================================================== */}

              {activeTab === "pricing" && (

                <div className="p-5">

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                    {/* Pricing */}

                    <div className="rounded-xl border border-slate-200 p-5">

                      <h2 className="mb-5 font-semibold text-slate-900">Pricing</h2>

                      <div className="space-y-5">

                        <FormField label="Price" required>

                          <div className="relative">

                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>

                            <input type="number" required value={product.price} onChange={(e) => handlePriceChange(e.target.value)} className={`${inputClass} pl-8 ${pricingErrors.price ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`} aria-invalid={Boolean(pricingErrors.price)} />

                          </div>
                          {pricingErrors.price && <p className="mt-1.5 text-sm text-red-500">{pricingErrors.price}</p>}

                        </FormField>

                        <FormField label="Compare at Price">

                          <div className="relative">

                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>

                            <input type="number" value={product.compareAtPrice} onChange={(e) => updateProduct("compareAtPrice", Number(e.target.value))} className={`${inputClass} pl-8`} />

                          </div>

                        </FormField>

                        <div className="mt-5 flex justify-end">
                          <button type="button" onClick={handleSavePricing} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                            <Save className="h-4 w-4" />
                            Save Changes
                          </button>
                        </div>

                      </div>

                    </div>


                    {/* Inventory */}

                    <div className="rounded-xl border border-slate-200 p-5">

                      <h2 className="mb-5 font-semibold text-slate-900">Inventory</h2>

                      <div className="space-y-5">

                        <FormField label="Stock Quantity" required>

                          <input
                            type="number"
                            required
                            value={product.stockQuantity}
                            onChange={(e) => {
                              const value = e.target.value === '' ? '' : Number(e.target.value)
                              updateProduct("stockQuantity", value)
                              setInventoryErrors((prev) => prev.stockQuantity
                                ? {
                                    ...prev,
                                    stockQuantity: value === '' ? 'Stock Quantity is required' : '',
                                  }
                                : prev)
                            }}
                            className={`${inputClass} ${inventoryErrors.stockQuantity ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`}
                            aria-invalid={Boolean(inventoryErrors.stockQuantity)}
                          />
                          {inventoryErrors.stockQuantity && <p className="mt-1.5 text-sm text-red-500">{inventoryErrors.stockQuantity}</p>}

                        </FormField>
                        
                        <div className="mt-3 grid grid-cols-3 gap-4">
                          <div className="rounded-lg border border-slate-200 p-3">
                            <p className="text-xs font-medium text-slate-500">Available</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">{(product.stockQuantity ?? 0) - (product.reservedQuantity ?? 0)}</p>
                          </div>
                          <div className="rounded-lg border border-slate-200 p-3">
                            <p className="text-xs font-medium text-slate-500">Reserved</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">{product.reservedQuantity ?? 0}</p>
                          </div>
                          <div className="rounded-lg border border-slate-200 p-3">
                            <p className="text-xs font-medium text-slate-500">Sold</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">{product.soldQuantity ?? 0}</p>
                          </div>
                        </div>

                        

                      </div>


                      {/* Visibility */}

                      <div className="mt-5 rounded-xl border border-slate-200 p-5">

                        <h2 className="mb-5 font-semibold text-slate-900">Product Visibility</h2>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                          <label className="flex items-center justify-between rounded-lg border border-slate-200 p-4">

                            <div>

                              <p className="text-sm font-medium">Featured Product</p>

                              <p className="mt-1 text-xs text-slate-500">Show this product in featured sections.</p>

                            </div>

                            <ToggleSwitch size="sm" checked={product.isFeatured} onChange={(v) => updateProduct('isFeatured', v)} />

                          </label>


                          <label className="flex items-center justify-between rounded-lg border border-slate-200 p-4">

                            <div>

                              <p className="text-sm font-medium">Active Product</p>

                              <p className="mt-1 text-xs text-slate-500">Product will be visible to customers.</p>

                            </div>

                            <ToggleSwitch size="sm" checked={isActive} onChange={(v) => setIsActive(v)} />

                          </label>

                        </div>

                      </div>

                      <div className="mt-5 flex justify-end">
                        <button type="button" onClick={handleSaveInventory} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                          <Save className="h-4 w-4" />
                          Save Changes
                        </button>
                      </div>

                    </div>

                  </div>


                </div>

              )}


              


              

            </section>


            

          </div>

  );
};


// =====================================================
// REUSABLE COMPONENTS
// =====================================================

const inputClass =
  "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const selectClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";


const FormField = ({
  label,
  required = false,
  children,
  className = "",
}) => {
  return (
    <div className={className}>

      <label className="mb-1.5 block text-sm font-medium text-slate-700">

        {label}

        {required && (
          <span className="text-red-500"> {" "}*</span>
        )}

      </label>

      {children}

    </div>
  );
};


const ReadOnlyField = ({
  label,
  value,
}) => {
  return (
    <FormField label={label}>

      <input value={value} readOnly className={`${inputClass} bg-slate-50 text-slate-500`} />

    </FormField>
  );
};


const EditorButton = ({ icon }) => {
  return (
    <button type="button" className="rounded p-1.5 hover:bg-slate-200">
      {React.cloneElement(icon, {
        className: "h-4 w-4",
      })}
    </button>
  );
};


// Sidebar helper components removed


export default ProductDetails;
