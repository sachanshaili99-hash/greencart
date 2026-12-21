import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { useAppContext } from '../../context/AppContext'
import { resolveImage } from '../../utils/resolveImage'

const ProductList = () => {
  const { products, currency, axios, fetchProducts } = useAppContext()

  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    offerPrice: '',
    description: ''
  })
  const [saving, setSaving] = useState(false)

  const toggleStock = async (id, inStock) => {
    try {
      const { data } = await axios.post('/api/product/stock', { id, inStock })

      if (data.success) {
        fetchProducts()
        toast.success(data.message || 'Stock updated')
      } else {
        toast.error(data.message || 'Failed to update stock')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update stock')
    }
  }

  const openEditForm = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name || '',
      category: product.category || '',
      price: product.price ?? '',
      offerPrice: product.offerPrice ?? '',
      description: Array.isArray(product.description)
        ? product.description.join('\n')
        : product.description || ''
    })
  }

  const handleUpdate = async (e) => {
    e.preventDefault()

    if (!formData.name.trim() || !formData.category.trim()) {
      toast.error('Please enter product name and category')
      return
    }

    if (
      formData.price === '' ||
      formData.offerPrice === '' ||
      Number(formData.price) < 0 ||
      Number(formData.offerPrice) < 0 ||
      Number(formData.offerPrice) > Number(formData.price)
    ) {
      toast.error('Please enter valid prices')
      return
    }

    try {
      setSaving(true)

      const { data } = await axios.post('/api/product/update', {
        id: editingProduct._id,
        productData: {
          ...formData,
          price: Number(formData.price),
          offerPrice: Number(formData.offerPrice)
        }
      })

      if (data.success) {
        toast.success(data.message || 'Product updated successfully')
        setEditingProduct(null)
        fetchProducts()
      } else {
        toast.error(data.message || 'Failed to update product')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update product')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmed) return

    try {
      const { data } = await axios.post('/api/product/delete', { id })

      if (data.success) {
        toast.success(data.message || 'Product deleted successfully')
        fetchProducts()
      } else {
        toast.error(data.message || 'Failed to delete product')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete product')
    }
  }

  return (
    <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll flex flex-col">
      <div className="w-full md:p-10 p-4">
        <h2 className="pb-4 text-lg font-medium">All Products</h2>

        {editingProduct && (
          <form
            onSubmit={handleUpdate}
            className="mb-6 max-w-4xl w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-5"
          >
            <h3 className="text-lg font-semibold mb-4">Edit Product</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Product Name</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded p-2 mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Category</label>
                <input
                  required
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full border dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded p-2 mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Price</label>
                <input
                  required
                  min="0"
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="w-full border dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded p-2 mt-1"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Offer Price</label>
                <input
                  required
                  min="0"
                  type="number"
                  value={formData.offerPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, offerPrice: e.target.value })
                  }
                  className="w-full border dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded p-2 mt-1"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full border dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 rounded p-2 mt-1"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                type="submit"
                disabled={saving}
                className="bg-primary text-white px-5 py-2 rounded disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="border border-gray-400 dark:border-gray-600 dark:text-gray-200 px-5 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-col items-center max-w-5xl w-full overflow-x-auto rounded-md bg-white dark:bg-gray-900 border border-gray-500/20 dark:border-gray-700">
          <table className="table-auto w-full">
            <thead className="text-gray-900 dark:text-gray-100 text-sm text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Selling Price</th>
                <th className="px-4 py-3 font-semibold">In Stock</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="text-sm text-gray-500 dark:text-gray-300">
              {products.map((product) => (
                <tr key={product._id} className="border-t border-gray-500/20 dark:border-gray-700">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 min-w-40">
                      <div className="border border-gray-300 dark:border-gray-700 rounded overflow-hidden shrink-0">
                        <img
                          src={resolveImage(product.image?.[0])}
                          alt={product.name}
                          className="w-16 h-16 object-cover"
                        />
                      </div>
                      <span>{product.name}</span>
                    </div>
                  </td>

                  <td className="px-4 py-3">{product.category}</td>

                  <td className="px-4 py-3">
                    {currency}{product.offerPrice}
                  </td>

                  <td className="px-4 py-3">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        onChange={() =>
                          toggleStock(product._id, !product.inStock)
                        }
                        checked={Boolean(product.inStock)}
                        type="checkbox"
                        className="sr-only peer"
                      />
                      <div className="w-12 h-7 bg-slate-300 dark:bg-slate-600 rounded-full peer peer-checked:bg-blue-600 transition-colors"></div>
                      <span className="absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5"></span>
                    </label>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditForm(product)}
                        className="bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(product._id)}
                        className="bg-red-600 text-white px-3 py-1.5 rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {products.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-6">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default ProductList